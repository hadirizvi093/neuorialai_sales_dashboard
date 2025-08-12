const express = require('express');
const { 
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
} = require('../controllers/callController');

const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Apply authentication to all routes
router.use(auth);

// Call management routes
router.route('/')
  .get(getCalls); // Get all calls with filtering

router.route('/active')
  .get(getActiveCalls); // Get active calls with real-time data

router.route('/analytics')
  .get(getCallAnalytics); // Get call analytics with performance metrics

// Performance monitoring routes
router.route('/performance/global')
  .get(getGlobalPerformance); // Get global performance statistics

router.route('/initiate')
  .post(initiateCall); // Initiate new call

// Individual call routes
router.route('/:id')
  .get(getCall) // Get single call with real-time data
  .delete(authorize('admin'), deleteCall); // Delete call (admin only)

router.route('/:id/transcript')
  .get(getCallTranscript); // Get call transcript

router.route('/:id/end')
  .post(endCall); // End active call

router.route('/:id/notes')
  .put(updateCallNotes); // Update call notes

router.route('/:id/qualification')
  .post(updateQualification); // Update qualification data

router.route('/:id/metrics')
  .get(getCallMetrics); // Get real-time call metrics

module.exports = router;