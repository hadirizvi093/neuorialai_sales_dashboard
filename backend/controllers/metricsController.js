const Call = require('../models/Call');
const Lead = require('../models/Lead');
const Metrics = require('../models/Metrics');
const logger = require('../utils/logger');

// @desc    Get real-time metrics
// @route   GET /api/metrics/realtime
// @access  Private
const getRealTimeMetrics = async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Get active calls count
    const activeCalls = await Call.countDocuments({
      status: { $in: ['initiated', 'ringing', 'in_progress'] }
    });

    // Get today's call metrics
    const todayMetrics = await Call.aggregate([
      { $match: { startTime: { $gte: todayStart } } },
      {
        $group: {
          _id: null,
          totalCalls: { $sum: 1 },
          completedCalls: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          qualifiedCalls: { $sum: { $cond: [{ $eq: ['$outcome', 'qualified'] }, 1, 0] } },
          avgDuration: { $avg: '$duration' },
          avgResponseTime: { $avg: 2.5 } // This would come from actual response time tracking
        }
      }
    ]);

    // Get qualified leads count
    const qualifiedLeads = await Lead.countDocuments({
      qualificationScore: { $gte: 60 },
      isActive: true
    });

    const metrics = todayMetrics[0] || {
      totalCalls: 0,
      completedCalls: 0,
      qualifiedCalls: 0,
      avgDuration: 0,
      avgResponseTime: 0
    };

    // Calculate conversion rate
    const conversionRate = metrics.completedCalls > 0 
      ? (metrics.qualifiedCalls / metrics.completedCalls) * 100 
      : 0;

    const realTimeData = {
      activeCalls,
      totalCallsToday: metrics.totalCalls,
      qualifiedLeads,
      avgResponseTime: metrics.avgResponseTime,
      conversionRate: Math.round(conversionRate * 10) / 10,
      systemHealth: activeCalls < 40 ? 'healthy' : activeCalls < 50 ? 'warning' : 'critical',
      lastUpdate: now
    };

    res.status(200).json({
      success: true,
      data: realTimeData
    });
  } catch (error) {
    logger.error('Get real-time metrics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch real-time metrics'
    });
  }
};

// @desc    Get dashboard metrics
// @route   GET /api/metrics/dashboard
// @access  Private
const getDashboardMetrics = async (req, res) => {
  try {
    const { range = '24h' } = req.query;
    
    let startDate;
    const endDate = new Date();
    
    switch (range) {
      case '1h':
        startDate = new Date(endDate.getTime() - 60 * 60 * 1000);
        break;
      case '24h':
        startDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000);
    }

    // Get call metrics for the period
    const callMetrics = await Call.aggregate([
      { $match: { startTime: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: null,
          totalCalls: { $sum: 1 },
          completedCalls: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          qualifiedCalls: { $sum: { $cond: [{ $eq: ['$outcome', 'qualified'] }, 1, 0] } },
          avgDuration: { $avg: '$duration' },
          totalCost: { $sum: '$cost' }
        }
      }
    ]);

    // Get lead metrics for the period
    const leadMetrics = await Lead.aggregate([
      { $match: { createdAt: { $gte: startDate, $lte: endDate }, isActive: true } },
      {
        $group: {
          _id: null,
          totalLeads: { $sum: 1 },
          qualifiedLeads: { $sum: { $cond: [{ $gte: ['$qualificationScore', 60] }, 1, 0] } },
          avgScore: { $avg: '$qualificationScore' }
        }
      }
    ]);

    const calls = callMetrics[0] || {};
    const leads = leadMetrics[0] || {};

    const dashboardData = {
      period: range,
      dateRange: { startDate, endDate },
      calls: {
        total: calls.totalCalls || 0,
        completed: calls.completedCalls || 0,
        qualified: calls.qualifiedCalls || 0,
        averageDuration: Math.round(calls.avgDuration || 0),
        totalCost: calls.totalCost || 0,
        completionRate: calls.totalCalls > 0 ? (calls.completedCalls / calls.totalCalls) * 100 : 0,
        qualificationRate: calls.completedCalls > 0 ? (calls.qualifiedCalls / calls.completedCalls) * 100 : 0
      },
      leads: {
        total: leads.totalLeads || 0,
        qualified: leads.qualifiedLeads || 0,
        averageScore: Math.round(leads.avgScore || 0),
        qualificationRate: leads.totalLeads > 0 ? (leads.qualifiedLeads / leads.totalLeads) * 100 : 0
      }
    };

    res.status(200).json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    logger.error('Get dashboard metrics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard metrics'
    });
  }
};

// @desc    Get performance chart data
// @route   GET /api/metrics/performance
// @access  Private
const getPerformanceData = async (req, res) => {
  try {
    const { period = 'hour', limit = 24 } = req.query;
    
    let groupBy, dateFormat;
    
    switch (period) {
      case 'hour':
        groupBy = {
          year: { $year: '$startTime' },
          month: { $month: '$startTime' },
          day: { $dayOfMonth: '$startTime' },
          hour: { $hour: '$startTime' }
        };
        dateFormat = '%Y-%m-%d %H:00';
        break;
      case 'day':
        groupBy = {
          year: { $year: '$startTime' },
          month: { $month: '$startTime' },
          day: { $dayOfMonth: '$startTime' }
        };
        dateFormat = '%Y-%m-%d';
        break;
      default:
        groupBy = {
          year: { $year: '$startTime' },
          month: { $month: '$startTime' },
          day: { $dayOfMonth: '$startTime' },
          hour: { $hour: '$startTime' }
        };
        dateFormat = '%Y-%m-%d %H:00';
    }

    const performanceData = await Call.aggregate([
      {
        $group: {
          _id: groupBy,
          calls: { $sum: 1 },
          qualified: { $sum: { $cond: [{ $eq: ['$outcome', 'qualified'] }, 1, 0] } },
          avgScore: { $avg: '$qualificationData.score' },
          avgDuration: { $avg: '$duration' }
        }
      },
      {
        $addFields: {
          qualificationRate: {
            $cond: [
              { $gt: ['$calls', 0] },
              { $multiply: [{ $divide: ['$qualified', '$calls'] }, 100] },
              0
            ]
          },
          time: {
            $dateToString: {
              format: dateFormat,
              date: {
                $dateFromParts: {
                  year: '$_id.year',
                  month: '$_id.month',
                  day: '$_id.day',
                  hour: '$_id.hour'
                }
              }
            }
          }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1, '_id.hour': 1 } },
      { $limit: parseInt(limit) }
    ]);

    res.status(200).json({
      success: true,
      data: { performanceData }
    });
  } catch (error) {
    logger.error('Get performance data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch performance data'
    });
  }
};

// @desc    Get call metrics
// @route   GET /api/metrics/calls
// @access  Private
const getCallMetrics = async (req, res) => {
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
    } else {
      // Default to last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      dateFilter = { startTime: { $gte: thirtyDaysAgo } };
    }

    const metrics = await Call.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          totalCalls: { $sum: 1 },
          completedCalls: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          qualifiedCalls: { $sum: { $cond: [{ $eq: ['$outcome', 'qualified'] }, 1, 0] } },
          avgDuration: { $avg: '$duration' },
          totalDuration: { $sum: '$duration' },
          totalCost: { $sum: '$cost' }
        }
      }
    ]);

    const result = metrics[0] || {};
    
    // Calculate additional metrics
    result.completionRate = result.totalCalls > 0 ? (result.completedCalls / result.totalCalls) * 100 : 0;
    result.qualificationRate = result.completedCalls > 0 ? (result.qualifiedCalls / result.completedCalls) * 100 : 0;
    result.costPerCall = result.totalCalls > 0 ? result.totalCost / result.totalCalls : 0;

    res.status(200).json({
      success: true,
      data: { metrics: result }
    });
  } catch (error) {
    logger.error('Get call metrics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch call metrics'
    });
  }
};

// @desc    Get lead metrics
// @route   GET /api/metrics/leads
// @access  Private
const getLeadMetrics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    } else {
      // Default to last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      dateFilter = { createdAt: { $gte: thirtyDaysAgo } };
    }

    const metrics = await Lead.aggregate([
      { $match: { ...dateFilter, isActive: true } },
      {
        $group: {
          _id: null,
          totalLeads: { $sum: 1 },
          qualifiedLeads: { $sum: { $cond: [{ $gte: ['$qualificationScore', 60] }, 1, 0] } },
          highPriorityLeads: { $sum: { $cond: [{ $gte: ['$qualificationScore', 80] }, 1, 0] } },
          avgScore: { $avg: '$qualificationScore' },
          convertedLeads: { $sum: { $cond: [{ $eq: ['$status', 'converted'] }, 1, 0] } }
        }
      }
    ]);

    // Get lead distribution by status
    const statusDistribution = await Lead.aggregate([
      { $match: { ...dateFilter, isActive: true } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get lead distribution by industry
    const industryDistribution = await Lead.aggregate([
      { $match: { ...dateFilter, isActive: true } },
      {
        $group: {
          _id: '$industry',
          count: { $sum: 1 },
          avgScore: { $avg: '$qualificationScore' }
        }
      }
    ]);

    const result = metrics[0] || {};
    
    // Calculate additional metrics
    result.qualificationRate = result.totalLeads > 0 ? (result.qualifiedLeads / result.totalLeads) * 100 : 0;
    result.conversionRate = result.qualifiedLeads > 0 ? (result.convertedLeads / result.qualifiedLeads) * 100 : 0;

    res.status(200).json({
      success: true,
      data: {
        metrics: result,
        distributions: {
          status: statusDistribution,
          industry: industryDistribution
        }
      }
    });
  } catch (error) {
    logger.error('Get lead metrics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch lead metrics'
    });
  }
};

module.exports = {
  getRealTimeMetrics,
  getDashboardMetrics,
  getPerformanceData,
  getCallMetrics,
  getLeadMetrics
};