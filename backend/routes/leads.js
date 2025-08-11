const express = require('express');
const { body, query } = require('express-validator');
const leadController = require('../controllers/leadController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const authorize = require('../middleware/authorize');

const router = express.Router();

// @route   GET /api/leads
// @desc    Get all leads with filtering and pagination
// @access  Private
router.get('/', [
  auth,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status').optional().isIn(['new', 'contacted', 'qualified', 'not_qualified', 'callback_requested', 'converted', 'do_not_call']),
  query('priority').optional().isIn(['low', 'medium', 'high']),
  query('assignedTo').optional().isMongoId().withMessage('Invalid assignedTo ID')
], validate, leadController.getLeads);

// @route   GET /api/leads/qualified
// @desc    Get qualified leads (score >= 60)
// @access  Private
router.get('/qualified', [
  auth,
  query('minScore').optional().isInt({ min: 0, max: 100 }).withMessage('Min score must be between 0 and 100')
], validate, leadController.getQualifiedLeads);

// @route   GET /api/leads/due
// @desc    Get leads due for calling
// @access  Private
router.get('/due', auth, leadController.getLeadsDue);

// @route   GET /api/leads/export
// @desc    Export leads to CSV or Excel
// @access  Private
router.get('/export', [
  auth,
  query('format').isIn(['csv', 'xlsx']).withMessage('Format must be csv or xlsx'),
  query('status').optional().isIn(['new', 'contacted', 'qualified', 'not_qualified', 'callback_requested', 'converted', 'do_not_call'])
], validate, leadController.exportLeads);

// @route   GET /api/leads/:id
// @desc    Get single lead
// @access  Private
router.get('/:id', [
  auth,
  validate
], leadController.getLead);

// @route   POST /api/leads
// @desc    Create new lead
// @access  Private
router.post('/', [
  auth,
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('phone')
    .matches(/^\+?[\d\s\-\(\)]+$/)
    .withMessage('Please provide a valid phone number'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('company')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Company name cannot exceed 200 characters'),
  body('industry')
    .optional()
    .isIn(['technology', 'healthcare', 'finance', 'retail', 'manufacturing', 'education', 'real_estate', 'other']),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array')
], validate, leadController.createLead);

// @route   PUT /api/leads/:id
// @desc    Update lead
// @access  Private
router.put('/:id', [
  auth,
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('phone')
    .optional()
    .matches(/^\+?[\d\s\-\(\)]+$/)
    .withMessage('Please provide a valid phone number'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('status')
    .optional()
    .isIn(['new', 'contacted', 'qualified', 'not_qualified', 'callback_requested', 'converted', 'do_not_call']),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']),
  body('qualificationScore')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Qualification score must be between 0 and 100')
], validate, leadController.updateLead);

// @route   DELETE /api/leads/:id
// @desc    Delete lead
// @access  Private (Admin or Manager only)
router.delete('/:id', [
  auth,
  authorize(['admin', 'manager'])
], leadController.deleteLead);

// @route   POST /api/leads/:id/assign
// @desc    Assign lead to user
// @access  Private (Manager or Admin only)
router.post('/:id/assign', [
  auth,
  authorize(['admin', 'manager']),
  body('assignedTo')
    .isMongoId()
    .withMessage('Invalid user ID')
], validate, leadController.assignLead);

// @route   POST /api/leads/:id/schedule
// @desc    Schedule next call for lead
// @access  Private
router.post('/:id/schedule', [
  auth,
  body('timeToCall')
    .isISO8601()
    .withMessage('Please provide a valid date and time')
], validate, leadController.scheduleCall);

// @route   POST /api/leads/bulk
// @desc    Bulk operations on leads
// @access  Private (Manager or Admin only)
router.post('/bulk', [
  auth,
  authorize(['admin', 'manager']),
  body('operation')
    .isIn(['assign', 'delete', 'update_status', 'add_tags'])
    .withMessage('Invalid bulk operation'),
  body('leadIds')
    .isArray({ min: 1 })
    .withMessage('Lead IDs array is required'),
  body('leadIds.*')
    .isMongoId()
    .withMessage('Invalid lead ID')
], validate, leadController.bulkOperation);

module.exports = router;