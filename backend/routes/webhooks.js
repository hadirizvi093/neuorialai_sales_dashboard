const express = require('express');
const webhookController = require('../controllers/webhookController');

const router = express.Router();

// @route   POST /api/webhooks/twilio/voice
// @desc    Handle Twilio voice webhooks
// @access  Public (Twilio webhook)
router.post('/twilio/voice', webhookController.handleTwilioVoice);

// @route   POST /api/webhooks/twilio/status
// @desc    Handle Twilio call status updates
// @access  Public (Twilio webhook)
router.post('/twilio/status', webhookController.handleTwilioStatus);

// @route   POST /api/webhooks/twilio/recording
// @desc    Handle Twilio recording webhooks
// @access  Public (Twilio webhook)
router.post('/twilio/recording', webhookController.handleTwilioRecording);

module.exports = router;