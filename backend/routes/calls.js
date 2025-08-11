const express = require('express');
const { body, query } = require('express-validator');
const callController = require('../controllers/callController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const authorize = require('../middleware/authorize');

const router = express.Router();

// @route   GET /api/calls
// @desc    Get all calls with filtering and pagination
// @access  Private
router.get('/', [
  auth,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status').optional().isIn(['initiated', 'ringing', 'in_progress', 'completed', 'failed', 'no_answer', 'busy']),
  query('outcome').optional().isIn(['qualified', 'not_qualified', 'callback_requested', 'no_answer', 'voicemail', 'wrong_number']),
  query('startDate').optional().isISO8601().withMessage('Invalid start date'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date')
], validate, callController.getCalls);

// @route   GET /api/calls/active
// @desc    Get active calls
// @access  Private
router.get('/active', auth, callController.getActiveCalls);

// @route   GET /api/calls/analytics
// @desc    Get call analytics
// @access  Private
router.get('/analytics', [
  auth,
  query('period').optional().isIn(['hour', 'day', 'week', 'month']).withMessage('Invalid period'),
  query('startDate').optional().isISO8601().withMessage('Invalid start date'),
  query('endDate').optional().isISO8601().withMessage('Invalid end date')
], validate, callController.getCallAnalytics);

// @route   GET /api/calls/:id
// @desc    Get single call
// @access  Private
router.get('/:id', auth, callController.getCall);

// @route   GET /api/calls/:id/transcript
// @desc    Get call transcript
// @access  Private
router.get('/:id/transcript', auth, callController.getCallTranscript);

// @route   POST /api/calls/initiate
// @desc    Initiate a new call
// @access  Private
router.post('/initiate', [
  auth,
  body('leadId')
    .isMongoId()
    .withMessage('Valid lead ID is required'),
  body('phoneNumber')
    .optional()
    .matches(/^\+?[\d\s\-\(\)]+$/)
    .withMessage('Please provide a valid phone number')
], validate, callController.initiateCall);

// @route   POST /api/calls/:id/end
// @desc    End an active call
// @access  Private
router.post('/:id/end', auth, callController.endCall);

// @route   PUT /api/calls/:id/notes
// @desc    Update call notes
// @access  Private
router.put('/:id/notes', [
  auth,
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters')
], validate, callController.updateCallNotes);

// @route   POST /api/calls/:id/qualification
// @desc    Update call qualification data
// @access  Private
router.post('/:id/qualification', [
  auth,
  body('score')
    .isInt({ min: 0, max: 100 })
    .withMessage('Score must be between 0 and 100'),
  body('budgetDiscussed')
    .optional()
    .isBoolean(),
  body('timelineDiscussed')
    .optional()
    .isBoolean(),
  body('painPointsIdentified')
    .optional()
    .isBoolean(),
  body('decisionMakerConfirmed')
    .optional()
    .isBoolean(),
  body('nextSteps')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Next steps cannot exceed 500 characters')
], validate, callController.updateQualification);

// @route   DELETE /api/calls/:id
// @desc    Delete call record
// @access  Private (Admin only)
router.delete('/:id', [
  auth,
  authorize(['admin'])
], callController.deleteCall);

module.exports = router;