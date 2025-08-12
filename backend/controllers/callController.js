const Call = require('../models/Call');
const Lead = require('../models/Lead');
const logger = require('../utils/logger');
const twilioService = require('../services/twilioService');
const realtimeCallerService = require('../services/realtimeCallerService');
const aiService = require('../services/aiService');

// @desc    Get all calls with filtering and pagination
// @route   GET /api/calls
// @access  Private
const getCalls = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      outcome,
      startDate,
      endDate,
      sortBy = 'startTime',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = {};
    
    if (status) query.status = status;
    if (outcome) query.outcome = outcome;
    
    if (startDate || endDate) {
      query.startTime = {};
      if (startDate) query.startTime.$gte = new Date(startDate);
      if (endDate) query.startTime.$lte = new Date(endDate);
    }

    // Role-based filtering
    if (req.user.role === 'rep') {
      const userLeads = await Lead.find({ assignedTo: req.user.id }).select('_id');
      query.leadId = { $in: userLeads.map(lead => lead._id) };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query
    const calls = await Call.find(query)
      .populate('leadId', 'name company phone email')
      .populate('initiatedBy', 'name email')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Call.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        calls,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get calls error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch calls'
    });
  }
};

// @desc    Get active calls with real-time metrics
// @route   GET /api/calls/active
// @access  Private
const getActiveCalls = async (req, res) => {
  try {
    // Get active calls from database
    const activeCalls = await Call.getActiveCalls();

    // Get real-time session data
    const realtimeActiveCalls = realtimeCallerService.getAllActiveCalls();
    const realtimeCallMap = new Map(
      realtimeActiveCalls.map(call => [call.callId, call])
    );

    // Transform for real-time dashboard with performance metrics
    const transformedCalls = activeCalls.map(call => {
      const realtimeSession = realtimeCallMap.get(call._id.toString());
      const callMetrics = realtimeCallerService.getCallMetrics(call._id);
      
      return {
        id: call._id,
        prospectName: call.leadId?.name,
        company: call.leadId?.company,
        phoneNumber: call.leadId?.phone,
        status: call.status,
        duration: call.duration,
        durationSeconds: call.duration,
        qualificationScore: call.qualificationData?.score || 0,
        startTime: call.startTime,
        currentPhase: call.status,
        sentimentScore: call.sentiment?.score || 0,
        connectionQuality: 'good', // This would come from Twilio
        canTransfer: true,
        
        // Real-time session data
        isListening: realtimeSession?.isListening || false,
        isSpeaking: realtimeSession?.isSpeaking || false,
        interruptionCount: realtimeSession?.interruptionCount || 0,
        
        // Performance metrics
        averageResponseTime: callMetrics?.averageResponseTime || 0,
        under500msPercentage: callMetrics?.under500msResponses && callMetrics?.messagesProcessed 
          ? (callMetrics.under500msResponses / callMetrics.messagesProcessed) * 100 
          : 0,
        messagesProcessed: callMetrics?.messagesProcessed || 0
      };
    });

    res.status(200).json({
      success: true,
      data: transformedCalls,
      globalMetrics: realtimeCallerService.getGlobalPerformanceStats()
    });
  } catch (error) {
    logger.error('Get active calls error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch active calls'
    });
  }
};

// @desc    Get call analytics with performance metrics
// @route   GET /api/calls/analytics
// @access  Private
const getCallAnalytics = async (req, res) => {
  try {
    const { period = 'day', startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        startTime: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    } else {
      // Default to last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      dateFilter = {
        startTime: { $gte: thirtyDaysAgo }
      };
    }

    // Aggregate call analytics with real-time performance metrics
    const analytics = await Call.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          totalCalls: { $sum: 1 },
          completedCalls: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          qualifiedCalls: { $sum: { $cond: [{ $eq: ['$outcome', 'qualified'] }, 1, 0] } },
          averageDuration: { $avg: '$duration' },
          totalDuration: { $sum: '$duration' },
          averageScore: { $avg: '$qualificationData.score' },
          totalCost: { $sum: '$cost' },
          
          // Count calls with conversations (real-time enabled)
          conversationalCalls: { $sum: { $cond: [{ $gt: [{ $size: '$conversation' }, 0] }, 1, 0] } },
          averageConversationLength: { $avg: { $size: '$conversation' } }
        }
      }
    ]);

    const result = analytics[0] || {
      totalCalls: 0,
      completedCalls: 0,
      qualifiedCalls: 0,
      averageDuration: 0,
      totalDuration: 0,
      averageScore: 0,
      totalCost: 0,
      conversationalCalls: 0,
      averageConversationLength: 0
    };

    // Calculate rates
    result.completionRate = result.totalCalls > 0 ? (result.completedCalls / result.totalCalls) * 100 : 0;
    result.qualificationRate = result.completedCalls > 0 ? (result.qualifiedCalls / result.completedCalls) * 100 : 0;
    result.costPerCall = result.totalCalls > 0 ? result.totalCost / result.totalCalls : 0;
    result.conversationalRate = result.totalCalls > 0 ? (result.conversationalCalls / result.totalCalls) * 100 : 0;

    // Add real-time performance stats
    const globalPerformance = realtimeCallerService.getGlobalPerformanceStats();
    
    res.status(200).json({
      success: true,
      data: { 
        analytics: result,
        realtimePerformance: globalPerformance
      }
    });
  } catch (error) {
    logger.error('Get call analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch call analytics'
    });
  }
};

// @desc    Get single call with real-time data
// @route   GET /api/calls/:id
// @access  Private
const getCall = async (req, res) => {
  try {
    const call = await Call.findById(req.params.id)
      .populate('leadId', 'name company phone email')
      .populate('initiatedBy', 'name email');

    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found'
      });
    }

    // Enhance with real-time data if call is active
    const callSession = realtimeCallerService.activeCalls.get(req.params.id);
    const callMetrics = realtimeCallerService.getCallMetrics(req.params.id);
    
    const enhancedCall = {
      ...call.toObject(),
      realtimeData: callSession ? {
        isListening: callSession.isListening,
        isSpeaking: callSession.isSpeaking,
        interruptionCount: callSession.interruptionCount,
        lastActivity: callSession.lastActivity,
        metrics: callMetrics
      } : null
    };

    res.status(200).json({
      success: true,
      data: { call: enhancedCall }
    });
  } catch (error) {
    logger.error('Get call error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch call'
    });
  }
};

// @desc    Get call transcript with real-time updates
// @route   GET /api/calls/:id/transcript
// @access  Private
const getCallTranscript = async (req, res) => {
  try {
    const call = await Call.findById(req.params.id).select('conversation');
    
    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { 
        transcript: call.conversation,
        callId: call._id,
        lastUpdated: call.updatedAt
      }
    });
  } catch (error) {
    logger.error('Get call transcript error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch call transcript'
    });
  }
};

// @desc    Initiate a new call with real-time setup
// @route   POST /api/calls/initiate
// @access  Private
const initiateCall = async (req, res) => {
  try {
    const { leadId, phoneNumber } = req.body;
    
    // Get lead data
    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    // Use lead's phone number if not provided
    const targetPhone = phoneNumber || lead.phone;

    // Validate phone number
    const phoneValidation = await twilioService.validatePhoneNumber(targetPhone);
    if (!phoneValidation.valid) {
      return res.status(400).json({
        success: false,
        message: `Invalid phone number: ${phoneValidation.error}`
      });
    }

    // Create call record
    const call = await Call.create({
      leadId: lead._id,
      initiatedBy: req.user.id,
      status: 'initiated'
    });

    logger.info(`Initiating real-time call for lead ${lead.name} by ${req.user.email}`);

    // Initiate Twilio call with optimized settings
    const twilioCall = await twilioService.initiateCall(targetPhone, call._id, {
      // Additional options for real-time optimization can be added here
    });
    
    // Update call with Twilio SID
    call.twilioCallSid = twilioCall.sid;
    call.status = 'ringing';
    await call.save();

    // Update lead
    lead.callHistory.push(call._id);
    lead.lastContactDate = new Date();
    await lead.save();

    // Emit real-time update
    req.io.emit('call:new', {
      id: call._id,
      prospectName: lead.name,
      company: lead.company,
      phoneNumber: targetPhone,
      status: call.status,
      qualificationScore: 0,
      startTime: call.startTime,
      twilioCallSid: twilioCall.sid
    });

    logger.info(`Real-time call initiated: ${call._id} -> Twilio SID: ${twilioCall.sid}`);

    res.status(201).json({
      success: true,
      message: 'Call initiated successfully',
      data: { 
        call: {
          id: call._id,
          twilioCallSid: call.twilioCallSid,
          status: call.status,
          leadId: lead._id,
          leadName: lead.name,
          phoneNumber: targetPhone
        }
      }
    });
  } catch (error) {
    logger.error('Initiate call error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to initiate call',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    End an active call with real-time cleanup
// @route   POST /api/calls/:id/end
// @access  Private
const endCall = async (req, res) => {
  try {
    const call = await Call.findById(req.params.id);
    
    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found'
      });
    }

    // End Twilio call if active
    if (call.twilioCallSid && call.status === 'in_progress') {
      await twilioService.endCall(call.twilioCallSid);
    }

    // End real-time session
    await realtimeCallerService.endCall(call._id, 'user_ended');

    // Update call record
    await call.endCall();

    // Get final metrics
    const finalMetrics = realtimeCallerService.getCallMetrics(call._id);

    // Emit real-time update
    req.io.emit('call:ended', {
      callId: call._id,
      duration: call.duration,
      outcome: call.outcome,
      finalMetrics
    });

    logger.info(`Call ended: ${call._id} by ${req.user.email} with metrics:`, finalMetrics);

    res.status(200).json({
      success: true,
      message: 'Call ended successfully',
      data: { 
        call,
        metrics: finalMetrics
      }
    });
  } catch (error) {
    logger.error('End call error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to end call'
    });
  }
};

// @desc    Update call notes
// @route   PUT /api/calls/:id/notes
// @access  Private
const updateCallNotes = async (req, res) => {
  try {
    const { notes } = req.body;
    
    const call = await Call.findByIdAndUpdate(
      req.params.id,
      { notes },
      { new: true, runValidators: true }
    );

    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Call notes updated successfully',
      data: { call }
    });
  } catch (error) {
    logger.error('Update call notes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update call notes'
    });
  }
};

// @desc    Update call qualification data
// @route   POST /api/calls/:id/qualification
// @access  Private
const updateQualification = async (req, res) => {
  try {
    const { score, budgetDiscussed, timelineDiscussed, painPointsIdentified, decisionMakerConfirmed, nextSteps } = req.body;
    
    const call = await Call.findById(req.params.id);
    
    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found'
      });
    }

    // Update qualification data
    call.qualificationData = {
      score,
      budgetDiscussed: budgetDiscussed !== undefined ? budgetDiscussed : call.qualificationData.budgetDiscussed,
      timelineDiscussed: timelineDiscussed !== undefined ? timelineDiscussed : call.qualificationData.timelineDiscussed,
      painPointsIdentified: painPointsIdentified !== undefined ? painPointsIdentified : call.qualificationData.painPointsIdentified,
      decisionMakerConfirmed: decisionMakerConfirmed !== undefined ? decisionMakerConfirmed : call.qualificationData.decisionMakerConfirmed,
      nextSteps: nextSteps || call.qualificationData.nextSteps
    };

    await call.updateQualificationScore(score);

    // Update lead qualification score
    const lead = await Lead.findById(call.leadId);
    if (lead) {
      await lead.updateQualificationScore(score);
      
      // Emit real-time update for qualified lead
      if (score >= 60) {
        req.io.emit('lead:qualified', {
          id: lead._id,
          contactName: lead.name,
          businessName: lead.company,
          qualificationScore: score,
          timestamp: new Date()
        });
      }
    }

    logger.info(`Call qualification updated: ${call._id} with score ${score}`);

    res.status(200).json({
      success: true,
      message: 'Qualification data updated successfully',
      data: { call }
    });
  } catch (error) {
    logger.error('Update qualification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update qualification data'
    });
  }
};

// @desc    Get real-time call performance metrics
// @route   GET /api/calls/:id/metrics
// @access  Private
const getCallMetrics = async (req, res) => {
  try {
    const callId = req.params.id;
    const metrics = realtimeCallerService.getCallMetrics(callId);
    
    if (!metrics) {
      return res.status(404).json({
        success: false,
        message: 'Call metrics not found (call may not be active)'
      });
    }

    res.status(200).json({
      success: true,
      data: { metrics }
    });
  } catch (error) {
    logger.error('Get call metrics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch call metrics'
    });
  }
};

// @desc    Get global performance statistics
// @route   GET /api/calls/performance/global
// @access  Private
const getGlobalPerformance = async (req, res) => {
  try {
    const stats = realtimeCallerService.getGlobalPerformanceStats();
    
    res.status(200).json({
      success: true,
      data: { performance: stats }
    });
  } catch (error) {
    logger.error('Get global performance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch global performance stats'
    });
  }
};

// @desc    Delete call record
// @route   DELETE /api/calls/:id
// @access  Private (Admin only)
const deleteCall = async (req, res) => {
  try {
    const call = await Call.findByIdAndDelete(req.params.id);
    
    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found'
      });
    }

    // Clean up real-time session if active
    if (realtimeCallerService.activeCalls.has(req.params.id)) {
      await realtimeCallerService.endCall(req.params.id, 'deleted');
    }

    // Remove call from lead's call history
    await Lead.findByIdAndUpdate(
      call.leadId,
      { $pull: { callHistory: call._id } }
    );

    logger.info(`Call deleted: ${call._id} by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'Call deleted successfully'
    });
  } catch (error) {
    logger.error('Delete call error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete call'
    });
  }
};

module.exports = {
  getCalls,
  getActiveCalls,
  getCallAnalytics,
  getCall,
  getCallTranscript,
  initiateCall,
  endCall,
  updateCallNotes,
  updateQualification,
  getCallMetrics,
  getGlobalPerformance,
  deleteCall
};