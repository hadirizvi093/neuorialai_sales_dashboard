const User = require('../models/User');
const Lead = require('../models/Lead');
const Call = require('../models/Call');
const Metrics = require('../models/Metrics');
const logger = require('../utils/logger');

// @desc    Get admin dashboard data
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
const getDashboardData = async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Get user statistics
    const userStats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          active: { $sum: { $cond: ['$isActive', 1, 0] } }
        }
      }
    ]);

    // Get lead statistics
    const leadStats = await Lead.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgScore: { $avg: '$qualificationScore' }
        }
      }
    ]);

    // Get call statistics for today
    const todayCallStats = await Call.aggregate([
      { $match: { startTime: { $gte: startOfDay } } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalDuration: { $sum: '$duration' },
          avgScore: { $avg: '$qualificationData.score' }
        }
      }
    ]);

    // Get system metrics
    const systemMetrics = {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      nodeVersion: process.version,
      environment: process.env.NODE_ENV
    };

    // Get recent activity
    const recentCalls = await Call.find()
      .populate('leadId', 'name company')
      .populate('initiatedBy', 'name')
      .sort({ startTime: -1 })
      .limit(10);

    const recentLeads = await Lead.find({ isActive: true })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        userStats,
        leadStats,
        todayCallStats,
        systemMetrics,
        recentActivity: {
          calls: recentCalls,
          leads: recentLeads
        }
      }
    });
  } catch (error) {
    logger.error('Get admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data'
    });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      role,
      isActive,
      search
    } = req.query;

    // Build query
    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin only)
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    logger.info(`User role updated: ${user.email} to ${role} by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: { user }
    });
  } catch (error) {
    logger.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user role'
    });
  }
};

// @desc    Update user status
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin only)
const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    logger.info(`User status updated: ${user.email} to ${isActive ? 'active' : 'inactive'} by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'User status updated successfully',
      data: { user }
    });
  } catch (error) {
    logger.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status'
    });
  }
};

// @desc    Get system health metrics
// @route   GET /api/admin/system/health
// @access  Private (Admin only)
const getSystemHealth = async (req, res) => {
  try {
    const memoryUsage = process.memoryUsage();
    const uptime = process.uptime();
    
    // Get database stats
    const dbStats = await Promise.all([
      User.countDocuments(),
      Lead.countDocuments({ isActive: true }),
      Call.countDocuments(),
      Call.countDocuments({ status: { $in: ['initiated', 'ringing', 'in_progress'] } })
    ]);

    const [totalUsers, totalLeads, totalCalls, activeCalls] = dbStats;

    // Calculate system health score
    const healthScore = calculateHealthScore({
      memoryUsage: memoryUsage.heapUsed / memoryUsage.heapTotal,
      uptime,
      activeCalls,
      errorRate: 0 // This would be calculated from logs
    });

    const healthData = {
      status: healthScore >= 90 ? 'healthy' : healthScore >= 70 ? 'warning' : 'critical',
      score: healthScore,
      uptime: Math.floor(uptime),
      memory: {
        used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
        total: Math.round(memoryUsage.heapTotal / 1024 / 1024),
        percentage: Math.round((memoryUsage.heapUsed / memoryUsage.heapTotal) * 100)
      },
      database: {
        users: totalUsers,
        leads: totalLeads,
        calls: totalCalls,
        activeCalls
      },
      services: {
        twilio: 'connected', // This would be checked dynamically
        openai: 'connected',
        mongodb: 'connected'
      },
      lastChecked: new Date()
    };

    res.status(200).json({
      success: true,
      data: { health: healthData }
    });
  } catch (error) {
    logger.error('Get system health error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch system health'
    });
  }
};

// @desc    Get comprehensive call overview
// @route   GET /api/admin/calls/overview
// @access  Private (Admin only)
const getCallsOverview = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        startTime: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    }

    // Get comprehensive call statistics
    const overview = await Call.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          totalCalls: { $sum: 1 },
          completedCalls: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          qualifiedCalls: { $sum: { $cond: [{ $eq: ['$outcome', 'qualified'] }, 1, 0] } },
          totalDuration: { $sum: '$duration' },
          totalCost: { $sum: '$cost' },
          averageScore: { $avg: '$qualificationData.score' }
        }
      }
    ]);

    // Get call distribution by outcome
    const outcomeDistribution = await Call.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$outcome',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get hourly call volume
    const hourlyVolume = await Call.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: { $hour: '$startTime' },
          count: { $sum: 1 },
          avgScore: { $avg: '$qualificationData.score' }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: overview[0] || {},
        outcomeDistribution,
        hourlyVolume
      }
    });
  } catch (error) {
    logger.error('Get calls overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch calls overview'
    });
  }
};

// @desc    Trigger system backup
// @route   POST /api/admin/system/backup
// @access  Private (Admin only)
const triggerBackup = async (req, res) => {
  try {
    // This would trigger actual backup process
    logger.info(`System backup triggered by ${req.user.email}`);
    
    // Simulate backup process
    setTimeout(() => {
      logger.info('System backup completed');
    }, 5000);

    res.status(200).json({
      success: true,
      message: 'Backup process initiated',
      data: {
        backupId: `backup_${Date.now()}`,
        estimatedCompletion: new Date(Date.now() + 300000) // 5 minutes
      }
    });
  } catch (error) {
    logger.error('Trigger backup error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to trigger backup'
    });
  }
};

// Helper function to calculate system health score
const calculateHealthScore = ({ memoryUsage, uptime, activeCalls, errorRate }) => {
  let score = 100;
  
  // Memory usage penalty
  if (memoryUsage > 0.9) score -= 30;
  else if (memoryUsage > 0.8) score -= 15;
  else if (memoryUsage > 0.7) score -= 5;
  
  // Uptime bonus (longer uptime is better, but reset weekly)
  const weekInSeconds = 7 * 24 * 60 * 60;
  if (uptime > weekInSeconds) score += 5;
  
  // Active calls load
  if (activeCalls > 40) score -= 10;
  else if (activeCalls > 30) score -= 5;
  
  // Error rate penalty
  score -= errorRate * 10;
  
  return Math.max(0, Math.min(100, score));
};

module.exports = {
  getDashboardData,
  getUsers,
  updateUserRole,
  updateUserStatus,
  getSystemHealth,
  getCallsOverview,
  triggerBackup
};