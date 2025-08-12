const twilio = require('twilio');
const Call = require('../models/Call');
const Lead = require('../models/Lead');
const logger = require('../utils/logger');
const realtimeCallerService = require('../services/realtimeCallerService');
const speechToTextService = require('../services/speechToTextService');
const elevenLabsService = require('../services/elevenLabsService');

// @desc    Handle Twilio voice webhooks with real-time processing
// @route   POST /api/webhooks/twilio/voice
// @access  Public (Twilio webhook)
const handleTwilioVoice = async (req, res) => {
  try {
    const { CallSid, CallStatus, From, To, RecordingUrl, TranscriptionText } = req.body;
    
    // Create TwiML response
    const twiml = new twilio.twiml.VoiceResponse();
    
    // Find the call record
    let call = null;
    const callId = req.query.callId;
    
    if (callId) {
      call = await Call.findById(callId).populate('leadId');
    } else {
      call = await Call.findOne({ twilioCallSid: CallSid }).populate('leadId');
    }
    
    if (!call) {
      logger.error(`Call not found for Twilio SID: ${CallSid}`);
      twiml.say({ voice: 'Polly.Joanna' }, 'Sorry, there was an error processing your call.');
      return res.type('text/xml').send(twiml.toString());
    }

    // Update call status
    const newStatus = CallStatus === 'in-progress' ? 'in_progress' : CallStatus;
    if (call.status !== newStatus) {
      call.status = newStatus;
      await call.save();
    }

    // Handle different call events with real-time processing
    switch (CallStatus) {
      case 'ringing':
        logger.info(`Call ringing: ${CallSid}`);
        break;
        
      case 'in-progress':
        logger.info(`Call answered: ${CallSid} - Starting real-time session`);
        
        // Start real-time call session
        await realtimeCallerService.startCallSession(call._id, call.leadId, {
          sid: CallSid,
          from: From,
          to: To
        });
        
        // Set up WebSocket for real-time audio streaming
        // For now, we'll use the record/gather pattern but optimized
        twiml.say({ voice: 'Polly.Joanna' }, 'Please hold while I connect you to our AI assistant.');
        
        // Start gathering input with short timeout for responsiveness
        const gather = twiml.gather({
          action: `/api/webhooks/twilio/voice?callId=${call._id}`,
          method: 'POST',
          timeout: 3, // Short timeout for responsiveness
          speechTimeout: 'auto',
          enhanced: true, // Better speech recognition
          speechModel: 'experimental_conversations', // Real-time optimized
          profanityFilter: false
        });
        
        // Fallback redirect to continue the conversation
        twiml.redirect(`/api/webhooks/twilio/voice?callId=${call._id}&action=continue`);
        break;
        
      case 'completed':
      case 'failed':
      case 'busy':
      case 'no-answer':
        logger.info(`Call ${CallStatus}: ${CallSid}`);
        await realtimeCallerService.endCall(call._id, CallStatus);
        
        // Emit real-time update
        if (req.io) {
          req.io.emit('call:ended', {
            callId: call._id,
            status: CallStatus,
            duration: call.duration
          });
        }
        break;
    }

    // Handle speech input with real-time processing
    if (req.body.SpeechResult || TranscriptionText) {
      await handleRealtimeSpeechInput(call._id, req.body.SpeechResult || TranscriptionText, twiml, req);
    } else if (req.query.action === 'continue') {
      // Continue conversation flow
      await handleContinueConversation(call._id, twiml);
    }

    res.type('text/xml').send(twiml.toString());
  } catch (error) {
    logger.error('Twilio voice webhook error:', error);
    
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say({ voice: 'Polly.Joanna' }, 'I apologize, but I\'m experiencing technical difficulties. Please try calling again later.');
    res.type('text/xml').send(twiml.toString());
  }
};

// Handle real-time speech input with streaming
const handleRealtimeSpeechInput = async (callId, speechText, twiml, req) => {
  try {
    if (!speechText || speechText.trim().length === 0) {
      // No speech detected, continue listening
      const gather = twiml.gather({
        action: `/api/webhooks/twilio/voice?callId=${callId}`,
        method: 'POST',
        timeout: 3,
        speechTimeout: 'auto',
        enhanced: true,
        speechModel: 'experimental_conversations'
      });
      
      twiml.redirect(`/api/webhooks/twilio/voice?callId=${callId}&action=continue`);
      return;
    }

    logger.info(`Speech input for call ${callId}: ${speechText}`);
    
    // Process with real-time caller service
    const call = await Call.findById(callId).populate('leadId');
    if (!call) {
      twiml.say({ voice: 'Polly.Joanna' }, 'I\'m sorry, there was an error. Please try again.');
      return;
    }

    // Simulate audio buffer (in production, this would be actual audio data)
    const mockAudioBuffer = Buffer.from(speechText, 'utf-8'); // Placeholder
    
    // Add user message to conversation
    await call.addMessage('prospect', speechText);

    // Generate AI response using the real-time service
    let aiResponseGenerated = false;
    let fullAIResponse = '';

    // Use the real-time service to handle the user message
    const startTime = Date.now();
    
    // In a real implementation, you'd get the actual audio buffer from Twilio
    // For now, we'll work with the transcribed text directly
    const callSession = realtimeCallerService.activeCalls.get(callId);
    if (callSession) {
      await realtimeCallerService.handleUserMessage(callId, speechText, 0);
      
      // Get the latest AI response from the call record
      const updatedCall = await Call.findById(callId);
      const lastAIMessage = updatedCall.conversation
        .filter(msg => msg.speaker === 'ai')
        .slice(-1)[0];

      if (lastAIMessage) {
        fullAIResponse = lastAIMessage.message;
        aiResponseGenerated = true;

        // Generate TTS audio with ElevenLabs
        try {
          const audioUrl = await elevenLabsService.textToSpeech(fullAIResponse, {
            optimize_streaming_latency: 4,
            output_format: 'mp3_22050_32'
          });

          // Play the AI response
          twiml.play(audioUrl);
          
        } catch (ttsError) {
          logger.error('TTS generation error:', ttsError);
          // Fallback to Twilio's TTS
          twiml.say({ voice: 'Polly.Joanna' }, fullAIResponse);
        }

        const responseTime = Date.now() - startTime;
        logger.info(`Total response time for call ${callId}: ${responseTime}ms`);
        
        // Emit real-time update
        if (req.io) {
          req.io.emit('call:update', {
            callId,
            userMessage: speechText,
            aiResponse: fullAIResponse,
            responseTime,
            qualificationScore: updatedCall.qualificationData?.score
          });
        }
      }
    }

    if (!aiResponseGenerated) {
      // Fallback response
      twiml.say({ voice: 'Polly.Joanna' }, 'I understand. Could you tell me more about that?');
    }

    // Continue the conversation unless the AI decided to end it
    const shouldEndCall = await shouldEndCallBasedOnContext(callId);
    if (shouldEndCall) {
      twiml.say({ voice: 'Polly.Joanna' }, 'Thank you for your time. Have a great day!');
      twiml.hangup();
    } else {
      // Continue gathering input
      const gather = twiml.gather({
        action: `/api/webhooks/twilio/voice?callId=${callId}`,
        method: 'POST',
        timeout: 3,
        speechTimeout: 'auto',
        enhanced: true,
        speechModel: 'experimental_conversations'
      });
      
      twiml.redirect(`/api/webhooks/twilio/voice?callId=${callId}&action=continue`);
    }

  } catch (error) {
    logger.error('Real-time speech input error:', error);
    twiml.say({ voice: 'Polly.Joanna' }, 'I apologize, I didn\'t catch that. Could you please repeat?');
    
    // Continue listening
    const gather = twiml.gather({
      action: `/api/webhooks/twilio/voice?callId=${callId}`,
      method: 'POST',
      timeout: 3,
      speechTimeout: 'auto'
    });
  }
};

// Handle continue conversation flow
const handleContinueConversation = async (callId, twiml) => {
  try {
    // Check if there's an ongoing conversation
    const callSession = realtimeCallerService.activeCalls.get(callId);
    
    if (!callSession) {
      twiml.say({ voice: 'Polly.Joanna' }, 'Thank you for calling. Goodbye.');
      twiml.hangup();
      return;
    }

    // Continue gathering input
    const gather = twiml.gather({
      action: `/api/webhooks/twilio/voice?callId=${callId}`,
      method: 'POST',
      timeout: 5,
      speechTimeout: 'auto',
      enhanced: true,
      speechModel: 'experimental_conversations'
    });
    
    // If no input, prompt gently
    twiml.say({ voice: 'Polly.Joanna' }, 'I\'m here to help. What would you like to know?');
    
  } catch (error) {
    logger.error('Continue conversation error:', error);
    twiml.hangup();
  }
};

// Check if call should end based on AI decision
const shouldEndCallBasedOnContext = async (callId) => {
  try {
    const call = await Call.findById(callId);
    if (!call) return true;

    // End call if qualification score is determined (high or low)
    if (call.qualificationData?.score >= 60) {
      logger.info(`Call ${callId} ending - qualified with score ${call.qualificationData.score}`);
      return true;
    }

    if (call.qualificationData?.score !== undefined && call.qualificationData.score < 20 && call.conversation.length > 10) {
      logger.info(`Call ${callId} ending - not qualified with score ${call.qualificationData.score}`);
      return true;
    }

    // End call if conversation is too long (failsafe)
    if (call.conversation.length > 50) {
      logger.info(`Call ${callId} ending - conversation too long (${call.conversation.length} messages)`);
      return true;
    }

    return false;
  } catch (error) {
    logger.error('Should end call check error:', error);
    return true; // Default to ending call on error
  }
};

// @desc    Handle Twilio call status updates with real-time processing
// @route   POST /api/webhooks/twilio/status
// @access  Public (Twilio webhook)
const handleTwilioStatus = async (req, res) => {
  try {
    const { CallSid, CallStatus, CallDuration, RecordingUrl } = req.body;
    
    const call = await Call.findOne({ twilioCallSid: CallSid });
    
    if (call) {
      const oldStatus = call.status;
      call.status = CallStatus === 'completed' ? 'completed' : CallStatus;
      
      if (CallDuration) {
        call.duration = parseInt(CallDuration);
      }
      
      if (RecordingUrl) {
        call.recordingUrl = RecordingUrl;
      }
      
      if (CallStatus === 'completed') {
        call.endTime = new Date();
        
        // End the real-time session
        await realtimeCallerService.endCall(call._id, 'twilio_completed');
      }
      
      await call.save();
      
      logger.info(`Call status updated: ${CallSid} - ${oldStatus} -> ${CallStatus}`);
      
      // Emit real-time status update
      if (req.io) {
        req.io.emit('call:status', {
          callId: call._id,
          twilioCallSid: CallSid,
          status: CallStatus,
          duration: call.duration
        });
      }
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
        call.duration = Math.max(call.duration || 0, parseInt(RecordingDuration));
      }
      await call.save();
      
      logger.info(`Recording saved for call: ${CallSid} - ${RecordingUrl}`);
      
      // Emit real-time update
      if (req.io) {
        req.io.emit('call:recording', {
          callId: call._id,
          recordingUrl: RecordingUrl,
          duration: RecordingDuration
        });
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    logger.error('Twilio recording webhook error:', error);
    res.status(500).send('Error');
  }
};

// @desc    Handle real-time audio streaming (for future WebSocket implementation)
// @route   WebSocket /ws/audio/:callId
// @access  Public (Twilio Media Streams)
const handleAudioStream = async (ws, callId) => {
  try {
    logger.info(`Audio stream connected for call: ${callId}`);
    
    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data);
        
        switch (message.event) {
          case 'connected':
            logger.info(`Audio stream connected: ${callId}`);
            break;
            
          case 'start':
            logger.info(`Audio stream started: ${callId}`);
            break;
            
          case 'media':
            // Handle real-time audio chunks
            const audioChunk = Buffer.from(message.media.payload, 'base64');
            await realtimeCallerService.handleAudioStream(callId, audioChunk);
            break;
            
          case 'stop':
            logger.info(`Audio stream stopped: ${callId}`);
            break;
        }
      } catch (error) {
        logger.error('Audio stream message error:', error);
      }
    });
    
    ws.on('close', () => {
      logger.info(`Audio stream disconnected: ${callId}`);
    });
    
  } catch (error) {
    logger.error('Audio stream handler error:', error);
    ws.close();
  }
};

module.exports = {
  handleTwilioVoice,
  handleTwilioStatus,
  handleTwilioRecording,
  handleAudioStream
};