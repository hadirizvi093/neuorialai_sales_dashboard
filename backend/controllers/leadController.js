const Lead = require('../models/Lead');
const Call = require('../models/Call');
const logger = require('../utils/logger');
const { exportToCsv, exportToExcel } = require('../utils/exportUtils');

// @desc    Get all leads with filtering and pagination
// @route   GET /api/leads
// @access  Private
const getLeads = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      priority,
      assignedTo,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = { isActive: true };
    
    // Role-based filtering
    if (req.user.role === 'rep') {
      query.assignedTo = req.user.id;
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query
    const leads = await Lead.find(query)
      .populate('assignedTo', 'name email')
      .populate('callHistory', 'status outcome startTime duration')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Lead.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        leads,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get leads error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leads'
    });
  }
};

// @desc    Get qualified leads
// @route   GET /api/leads/qualified
// @access  Private
const getQualifiedLeads = async (req, res) => {
  try {
    const { minScore = 60 } = req.query;
    
    const query = {
      qualificationScore: { $gte: parseInt(minScore) },
      isActive: true
    };

    // Role-based filtering
    if (req.user.role === 'rep') {
      query.assignedTo = req.user.id;
    }

    const leads = await Lead.find(query)
      .populate('assignedTo', 'name email')
      .populate('callHistory', 'status outcome startTime duration qualificationData')
      .sort({ qualificationScore: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { leads }
    });
  } catch (error) {
    logger.error('Get qualified leads error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch qualified leads'
    });
  }
};

// @desc    Get leads due for calling
// @route   GET /api/leads/due
// @access  Private
const getLeadsDue = async (req, res) => {
  try {
    const query = {
      timeToCall: { $lte: new Date() },
      status: { $in: ['new', 'contacted', 'callback_requested'] },
      isActive: true
    };

    // Role-based filtering
    if (req.user.role === 'rep') {
      query.assignedTo = req.user.id;
    }

    const leads = await Lead.find(query)
      .populate('assignedTo', 'name email')
      .sort({ priority: -1, timeToCall: 1 });

    res.status(200).json({
      success: true,
      data: { leads }
    });
  } catch (error) {
    logger.error('Get leads due error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leads due for calling'
    });
  }
};

// @desc    Export leads
// @route   GET /api/leads/export
// @access  Private
const exportLeads = async (req, res) => {
  try {
    const { format, status, assignedTo } = req.query;
    
    const query = { isActive: true };
    
    // Role-based filtering
    if (req.user.role === 'rep') {
      query.assignedTo = req.user.id;
    }
    
    if (status) query.status = status;
    if (assignedTo) query.assignedTo = assignedTo;

    const leads = await Lead.find(query)
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    let fileBuffer, filename, contentType;

    if (format === 'csv') {
      fileBuffer = await exportToCsv(leads);
      filename = `leads-export-${new Date().toISOString().split('T')[0]}.csv`;
      contentType = 'text/csv';
    } else if (format === 'xlsx') {
      fileBuffer = await exportToExcel(leads);
      filename = `leads-export-${new Date().toISOString().split('T')[0]}.xlsx`;
      contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    }

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', contentType);
    res.send(fileBuffer);

    logger.info(`Leads exported by user ${req.user.email}: ${leads.length} records in ${format} format`);
  } catch (error) {
    logger.error('Export leads error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export leads'
    });
  }
};

// @desc    Get single lead
// @route   GET /api/leads/:id
// @access  Private
const getLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('callHistory')
      .populate('createdBy', 'name email');

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    // Check if user has access to this lead
    if (req.user.role === 'rep' && lead.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(200).json({
      success: true,
      data: { lead }
    });
  } catch (error) {
    logger.error('Get lead error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch lead'
    });
  }
};

// @desc    Create new lead
// @route   POST /api/leads
// @access  Private
const createLead = async (req, res) => {
  try {
    const leadData = {
      ...req.body,
      createdBy: req.user.id
    };

    // Check for duplicate phone number
    const existingLead = await Lead.findOne({ 
      phone: leadData.phone,
      isActive: true 
    });
    
    if (existingLead) {
      return res.status(400).json({
        success: false,
        message: 'Lead with this phone number already exists'
      });
    }

    const lead = await Lead.create(leadData);
    await lead.populate('assignedTo', 'name email');
    await lead.populate('createdBy', 'name email');

    // Emit real-time update
    req.io.emit('lead:new', {
      id: lead._id,
      name: lead.name,
      company: lead.company,
      status: lead.status,
      qualificationScore: lead.qualificationScore
    });

    logger.info(`New lead created: ${lead.name} by ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: { lead }
    });
  } catch (error) {
    logger.error('Create lead error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create lead'
    });
  }
};

// @desc    Update lead
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    // Check if user has access to this lead
    if (req.user.role === 'rep' && lead.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const updatedLead = await Lead.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email');

    // Emit real-time update
    req.io.emit('lead:updated', {
      id: updatedLead._id,
      name: updatedLead.name,
      status: updatedLead.status,
      qualificationScore: updatedLead.qualificationScore
    });

    logger.info(`Lead updated: ${updatedLead.name} by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'Lead updated successfully',
      data: { lead: updatedLead }
    });
  } catch (error) {
    logger.error('Update lead error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update lead'
    });
  }
};

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private (Admin or Manager only)
const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    // Soft delete
    lead.isActive = false;
    await lead.save();

    logger.info(`Lead deleted: ${lead.name} by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'Lead deleted successfully'
    });
  } catch (error) {
    logger.error('Delete lead error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete lead'
    });
  }
};

// @desc    Assign lead to user
// @route   POST /api/leads/:id/assign
// @access  Private (Manager or Admin only)
const assignLead = async (req, res) => {
  try {
    const { assignedTo } = req.body;
    
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { assignedTo },
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email');

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    logger.info(`Lead assigned: ${lead.name} to ${lead.assignedTo?.name} by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'Lead assigned successfully',
      data: { lead }
    });
  } catch (error) {
    logger.error('Assign lead error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign lead'
    });
  }
};

// @desc    Schedule call for lead
// @route   POST /api/leads/:id/schedule
// @access  Private
const scheduleCall = async (req, res) => {
  try {
    const { timeToCall } = req.body;
    
    const lead = await Lead.findById(req.params.id);
    
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    // Check if user has access to this lead
    if (req.user.role === 'rep' && lead.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await lead.scheduleNextCall(new Date(timeToCall));

    logger.info(`Call scheduled for lead: ${lead.name} at ${timeToCall} by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'Call scheduled successfully',
      data: { lead }
    });
  } catch (error) {
    logger.error('Schedule call error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to schedule call'
    });
  }
};

// @desc    Bulk operations on leads
// @route   POST /api/leads/bulk
// @access  Private (Manager or Admin only)
const bulkOperation = async (req, res) => {
  try {
    const { operation, leadIds, data } = req.body;
    
    let updateResult;
    
    switch (operation) {
      case 'assign':
        updateResult = await Lead.updateMany(
          { _id: { $in: leadIds }, isActive: true },
          { assignedTo: data.assignedTo }
        );
        break;
        
      case 'update_status':
        updateResult = await Lead.updateMany(
          { _id: { $in: leadIds }, isActive: true },
          { status: data.status }
        );
        break;
        
      case 'add_tags':
        updateResult = await Lead.updateMany(
          { _id: { $in: leadIds }, isActive: true },
          { $addToSet: { tags: { $each: data.tags } } }
        );
        break;
        
      case 'delete':
        updateResult = await Lead.updateMany(
          { _id: { $in: leadIds } },
          { isActive: false }
        );
        break;
        
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid bulk operation'
        });
    }

    logger.info(`Bulk operation ${operation} performed on ${leadIds.length} leads by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: `Bulk ${operation} completed successfully`,
      data: {
        modifiedCount: updateResult.modifiedCount,
        matchedCount: updateResult.matchedCount
      }
    });
  } catch (error) {
    logger.error('Bulk operation error:', error);
    res.status(500).json({
      success: false,
      message: 'Bulk operation failed'
    });
  }
};

module.exports = {
  getLeads,
  getQualifiedLeads,
  getLeadsDue,
  exportLeads,
  getLead,
  createLead,
  updateLead,
  deleteLead,
  assignLead,
  scheduleCall,
  bulkOperation
};