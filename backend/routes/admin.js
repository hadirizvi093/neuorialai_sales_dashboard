const express = require('express');
const { query } = require('express-validator');
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(auth);
router.use(authorize(['admin']));

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard data
// @access  Private (Admin only)
router.get('/dashboard', adminController.getDashboardData);

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/users', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('role').optional().isIn(['user', 'admin', 'manager', 'rep']),
  query('isActive').optional().isBoolean()
], validate, adminController.getUsers);

// @route   PUT /api/admin/users/:id/role
// @desc    Update user role
// @access  Private (Admin only)
router.put('/users/:id/role', [
  body('role').isIn(['user', 'admin', 'manager', 'rep']).withMessage('Invalid role')
], validate, adminController.updateUserRole);

// @route   PUT /api/admin/users/:id/status
// @desc    Activate/deactivate user
// @access  Private (Admin only)
router.put('/users/:id/status', [
  body('isActive').isBoolean().withMessage('isActive must be a boolean')
], validate, adminController.updateUserStatus);

// @route   GET /api/admin/system/health
// @desc    Get system health metrics
// @access  Private (Admin only)
router.get('/system/health', adminController.getSystemHealth);

// @route   GET /api/admin/calls/overview
// @desc    Get comprehensive call overview
// @access  Private (Admin only)
router.get('/calls/overview', [
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601()
], validate, adminController.getCallsOverview);

// @route   POST /api/admin/system/backup
// @desc    Trigger system backup
// @access  Private (Admin only)
router.post('/system/backup', adminController.triggerBackup);

module.exports = router;