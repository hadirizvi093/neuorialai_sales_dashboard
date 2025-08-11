const twilio = require('twilio');
const Call = require('../models/Call');
const Lead = require('../models/Lead');
const logger = require('../utils/logger');
const aiService = require('../services/aiService');
const speechService = require('../services/speechService');

// @desc    Handle Twilio voice webhooks
// @route   POST /api/webhooks/twilio/voice
// @access  Public (Twilio webhook)
const handleTwilioVoice = async (req, res) => {
  try {
    const { CallSid, CallStatus, From, To, RecordingUrl, TranscriptionText } = req.body;
    
    // Create TwiML response
    const twiml = new twilio.twiml.VoiceResponse();
    
    // Find the call record
    const call = await Call.findOne({ twilioCallSid: CallSid }).populate('leadId');
    
    if (!call) {
      logger.error(`Call not found for Twilio SID: ${CallSid}`);
      twiml.say('Sorry, there was an error processing your call.');
      return res.type('text/xml').send(twiml.toString());
    }

    // Update call status
    call.status = CallStatus === 'in-progress' ? 'in_progress' : CallStatus;
    await call.save();

    // Handle different call events
    switch (CallStatus) {
      case 'ringing':
        logger.info(`Call ringing: ${CallSid}`);
        break;
        
      case 'in-progress':
        logger.info(`Call answered: ${CallSid}`);
        
        // Start AI conversation
        const greeting = await aiService.generateGreeting(call.leadId);
        
        // Add greeting to conversation
        await call.addMessage('ai', greeting);
        
        // Convert to speech and play
        const audioUrl = await speechService.textToSpeech(greeting);
        twiml.play(audioUrl);
        
        // Set up recording and speech recognition
        twiml.record({
          action: `/api/webhooks/twilio/voice?callId=${call._id}`,
          method: 'POST',
          maxLength: 30,
          transcribe: true,
          transcribeCallback: `/api/webhooks/twilio/transcription?callId=${call._id}`
        });
        
        break;
        
      case 'completed':
        logger.info(`Call completed: ${CallSid}`);
        await call.endCall();
        
        // Emit real-time update
        req.app.get('io').emit('call:ended', {
          callId: call._id,
          duration: call.duration,
          outcome: call.outcome
        });
        break;
        
      default:
        logger.info(`Call status update: ${CallSid} - ${CallStatus}`);
    }

    // Handle speech input during call
    if (TranscriptionText && req.query.callId) {
      await handleSpeechInput(req.query.callId, TranscriptionText, twiml);
    }

    res.type('text/xml').send(twiml.toString());
  } catch (error) {
    logger.error('Twilio voice webhook error:', error);
    
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say('Sorry, there was an error processing your call. Please try again later.');
    res.type('text/xml').send(twiml.toString());
  }
};

// Handle speech input and generate AI response
const handleSpeechInput = async (callId, transcriptionText, twiml) => {
  try {
    const call = await Call.findById(callId).populate('leadId');
    
    if (!call || !transcriptionText) return;

    // Add prospect's message to conversation
    await call.addMessage('prospect', transcriptionText);

    // Generate AI response
    const aiResponse = await aiService.generateResponse(call.conversation, call.leadId);
    
    // Add AI response to conversation
    await call.addMessage('ai', aiResponse.message);

    // Update qualification score if provided
    if (aiResponse.qualificationScore !== undefined) {
      await call.updateQualificationScore(aiResponse.qualificationScore);
      
      // Update lead score
      const lead = await Lead.findById(call.leadId);
      if (lead) {
        await lead.updateQualificationScore(aiResponse.qualificationScore);
      }
    }

    // Convert AI response to speech
    const audioUrl = await speechService.textToSpeech(aiResponse.message);
    
    // Play AI response
    twiml.play(audioUrl);
    
    // Continue recording for next input
    if (!aiResponse.shouldEndCall) {
      twiml.record({
        action: `/api/webhooks/twilio/voice?callId=${callId}`,
        method: 'POST',
        maxLength: 30,
        transcribe: true,
        transcribeCallback: `/api/webhooks/twilio/transcription?callId=${callId}`
      });
    } else {
      // End the call
      twiml.say('Thank you for your time. Have a great day!');
      twiml.hangup();
    }

    // Emit real-time update
    req.app.get('io').emit('call:update', {
      id: call._id,
      qualificationScore: call.qualificationData.score,
      lastMessage: aiResponse.message,
      status: call.status
    });

  } catch (error) {
    logger.error('Handle speech input error:', error);
    twiml.say('I apologize, but I\'m having trouble processing your response. Could you please repeat that?');
  }
};

// @desc    Handle Twilio call status updates
// @route   POST /api/webhooks/twilio/status
// @access  Public (Twilio webhook)
const handleTwilioStatus = async (req, res) => {
  try {
    const { CallSid, CallStatus, CallDuration, RecordingUrl } = req.body;
    
    const call = await Call.findOne({ twilioCallSid: CallSid });
    
    if (call) {
      call.status = CallStatus === 'completed' ? 'completed' : CallStatus;
      
      if (CallDuration) {
        call.duration = parseInt(CallDuration);
      }
      
      if (RecordingUrl) {
        call.recordingUrl = RecordingUrl;
      }
      
      if (CallStatus === 'completed') {
        call.endTime = new Date();
      }
      
      await call.save();
      
      logger.info(`Call status updated: ${CallSid} - ${CallStatus}`);
    }

    res.status(200).send('OK');
  } catch (error) {
    logger.error('Twilio status webhook error:', error);
    res.status(500).send('Error');
  }
};

// @desc    Handle Twilio recording webhooks
// @route   POST /api/webhooks/twilio/recording
// @access  Public (Twilio webhook)
const handleTwilioRecording = async (req, res) => {
  try {
    const { CallSid, RecordingUrl, RecordingDuration } = req.body;
    
    const call = await Call.findOne({ twilioCallSid: CallSid });
    
    if (call) {
      call.recordingUrl = RecordingUrl;
      if (RecordingDuration) {
        call.duration = parseInt(RecordingDuration);
      }
      await call.save();
      
      logger.info(`Recording saved for call: ${CallSid}`);
    }

    res.status(200).send('OK');
  } catch (error) {
    logger.error('Twilio recording webhook error:', error);
    res.status(500).send('Error');
  }
};

module.exports = {
  handleTwilioVoice,
  handleTwilioStatus,
  handleTwilioRecording
};