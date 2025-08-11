const express = require('express');
const { query } = require('express-validator');
const metricsController = require('../controllers/metricsController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// @route   GET /api/metrics/realtime
// @desc    Get real-time metrics
// @access  Private
router.get('/realtime', auth, metricsController.getRealTimeMetrics);

// @route   GET /api/metrics/dashboard
// @desc    Get dashboard metrics
// @access  Private
router.get('/dashboard', [
  auth,
  query('range').optional().isIn(['1h', '24h', '7d', '30d']).withMessage('Invalid range')
], validate, metricsController.getDashboardMetrics);

// @route   GET /api/metrics/performance
// @desc    Get performance chart data
// @access  Private
router.get('/performance', [
  auth,
  query('period').optional().isIn(['hour', 'day', 'week', 'month']).withMessage('Invalid period'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
], validate, metricsController.getPerformanceData);

// @route   GET /api/metrics/calls
// @desc    Get call metrics
// @access  Private
router.get('/calls', [
  auth,
  query('startDate').optional().isISO8601().withMessage('Invalid start date'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date')
], validate, metricsController.getCallMetrics);

// @route   GET /api/metrics/leads
// @desc    Get lead metrics
// @access  Private
router.get('/leads', [
  auth,
  query('startDate').optional().isISO8601().withMessage('Invalid start date'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date')
], validate, metricsController.getLeadMetrics);

module.exports = router;