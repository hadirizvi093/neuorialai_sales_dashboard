const EventEmitter = require('events');
const WebSocket = require('ws');
const aiService = require('./aiService');
const elevenLabsService = require('./elevenLabsService');
const speechToTextService = require('./speechToTextService');
const twilioService = require('./twilioService');
const Call = require('../models/Call');
const Lead = require('../models/Lead');
const logger = require('../utils/logger');

class RealtimeCallerService extends EventEmitter {
  constructor() {
    super();
    this.activeCalls = new Map(); // callId -> callSession
    this.audioBuffers = new Map(); // sessionId -> audio chunks
    this.conversationStates = new Map(); // callId -> conversation state
    
    // Performance tracking for 500ms target
    this.performanceMetrics = new Map();
    
    // Cleanup intervals
    this.setupCleanupIntervals();
  }

  /**
   * Start a new real-time call session
   * @param {string} callId - Call ID
   * @param {Object} lead - Lead object
   * @param {Object} twilioCall - Twilio call object
   * @returns {Promise<Object>} Call session
   */
  async startCallSession(callId, lead, twilioCall) {
    try {
      const startTime = Date.now();
      
      // Initialize call session
      const callSession = {
        callId,
        lead,
        twilioCall,
        status: 'initializing',
        startTime: new Date(),
        conversationBuffer: [],
        audioBuffer: Buffer.alloc(0),
        isListening: false,
        isSpeaking: false,
        interruptionCount: 0,
        lastActivity: Date.now(),
        metrics: {
          responseTime: [],
          ttsLatency: [],
          sttLatency: [],
          aiLatency: []
        }
      };

      this.activeCalls.set(callId, callSession);
      this.conversationStates.set(callId, 'greeting');

      // Generate and play initial greeting
      const greeting = await aiService.generateGreeting(lead, callId);
      await this.playAIResponse(callId, greeting);

      // Start listening for user input
      this.startListening(callId);

      callSession.status = 'active';
      const initTime = Date.now() - startTime;
      
      logger.info(`Call session started: ${callId} in ${initTime}ms`);
      
      this.emit('call:started', {
        callId,
        lead: lead.name,
        initTime
      });

      return callSession;

    } catch (error) {
      logger.error(`Failed to start call session ${callId}:`, error);
      throw error;
    }
  }

  /**
   * Handle incoming audio stream from Twilio
   * @param {string} callId - Call ID
   * @param {Buffer} audioChunk - Audio data chunk
   */
  async handleAudioStream(callId, audioChunk) {
    const startTime = Date.now();
    const callSession = this.activeCalls.get(callId);
    
    if (!callSession || callSession.status !== 'active') {
      return;
    }

    try {
      // Accumulate audio chunks
      callSession.audioBuffer = Buffer.concat([callSession.audioBuffer, audioChunk]);
      callSession.lastActivity = Date.now();

      // Process when we have enough audio (optimize for 500ms chunks)
      const minBufferSize = 8000; // ~500ms of 16kHz audio
      if (callSession.audioBuffer.length >= minBufferSize) {
        await this.processAudioBuffer(callId);
      }

    } catch (error) {
      logger.error(`Audio stream processing error for ${callId}:`, error);
    }
  }

  /**
   * Process accumulated audio buffer
   * @param {string} callId - Call ID
   */
  async processAudioBuffer(callId) {
    const startTime = Date.now();
    const callSession = this.activeCalls.get(callId);
    
    if (!callSession) return;

    try {
      // Check if AI is currently speaking - handle interruption
      if (callSession.isSpeaking) {
        await this.handleInterruption(callId);
      }

      // Transcribe audio using Whisper
      const sttStartTime = Date.now();
      const transcription = await speechToTextService.transcribeAudio(
        callSession.audioBuffer,
        { format: 'wav', language: 'en' }
      );
      
      const sttLatency = Date.now() - sttStartTime;
      callSession.metrics.sttLatency.push(sttLatency);

      // Clear audio buffer
      callSession.audioBuffer = Buffer.alloc(0);

      if (transcription.text && transcription.text.trim().length > 0) {
        await this.handleUserMessage(callId, transcription.text, sttLatency);
      }

    } catch (error) {
      logger.error(`Audio buffer processing error for ${callId}:`, error);
    }
  }

  /**
   * Handle user message and generate AI response
   * @param {string} callId - Call ID
   * @param {string} userMessage - Transcribed user message
   * @param {number} sttLatency - STT processing time
   */
  async handleUserMessage(callId, userMessage, sttLatency = 0) {
    const startTime = Date.now();
    const callSession = this.activeCalls.get(callId);
    
    if (!callSession) return;

    try {
      // Add user message to call record
      const call = await Call.findById(callId);
      if (call) {
        await call.addMessage('prospect', userMessage);
      }

      logger.info(`User message (${callId}): ${userMessage}`);
      
      // Generate streaming AI response
      const aiStartTime = Date.now();
      let fullResponse = '';
      let isFirstChunk = true;

      const aiResponse = await aiService.generateStreamingResponse(
        userMessage,
        callId,
        callSession.lead,
        async (chunk, isComplete, response) => {
          if (chunk && !isComplete) {
            // Handle streaming AI response chunks
            fullResponse += chunk;
            
            // Start TTS for first chunk to reduce latency
            if (isFirstChunk && fullResponse.length > 10) {
              isFirstChunk = false;
              this.startStreamingTTS(callId, fullResponse);
            }
          }
          
          if (isComplete && response) {
            // AI response complete
            const aiLatency = Date.now() - aiStartTime;
            callSession.metrics.aiLatency.push(aiLatency);
            
            await this.handleAIResponseComplete(callId, response, aiLatency, sttLatency);
          }
        }
      );

    } catch (error) {
      logger.error(`User message handling error for ${callId}:`, error);
      await this.playErrorResponse(callId);
    }
  }

  /**
   * Handle completed AI response
   * @param {string} callId - Call ID
   * @param {Object} aiResponse - AI response object
   * @param {number} aiLatency - AI processing time
   * @param {number} sttLatency - STT processing time
   */
  async handleAIResponseComplete(callId, aiResponse, aiLatency, sttLatency) {
    const callSession = this.activeCalls.get(callId);
    if (!callSession) return;

    try {
      // Add AI message to call record
      const call = await Call.findById(callId);
      if (call) {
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
      }

      // Calculate total response time
      const totalLatency = aiLatency + sttLatency;
      callSession.metrics.responseTime.push(totalLatency);

      logger.info(`AI response (${callId}): ${aiResponse.message} [${totalLatency}ms total]`);

      // Check if we should end the call
      if (aiResponse.shouldEndCall) {
        await this.endCall(callId, 'ai_ended');
        return;
      }

      // Emit real-time updates
      this.emit('call:update', {
        callId,
        message: aiResponse.message,
        qualificationScore: aiResponse.qualificationScore,
        responseTime: totalLatency,
        metrics: this.getCallMetrics(callId)
      });

      // Performance warning if over 500ms
      if (totalLatency > 500) {
        logger.warn(`Call ${callId} response time ${totalLatency}ms exceeds 500ms target`);
      }

    } catch (error) {
      logger.error(`AI response completion error for ${callId}:`, error);
    }
  }

  /**
   * Start streaming TTS for immediate playback
   * @param {string} callId - Call ID
   * @param {string} text - Text to convert to speech
   */
  async startStreamingTTS(callId, text) {
    const ttsStartTime = Date.now();
    const callSession = this.activeCalls.get(callId);
    
    if (!callSession) return;

    try {
      callSession.isSpeaking = true;
      
      // Generate TTS with ElevenLabs optimized for speed
      const audioUrl = await elevenLabsService.textToSpeech(text, {
        optimize_streaming_latency: 4,
        output_format: 'mp3_22050_32'
      });

      const ttsLatency = Date.now() - ttsStartTime;
      callSession.metrics.ttsLatency.push(ttsLatency);

      // Play through Twilio
      await this.playAudioToCall(callId, audioUrl);

    } catch (error) {
      logger.error(`Streaming TTS error for ${callId}:`, error);
    }
  }

  /**
   * Play AI response audio
   * @param {string} callId - Call ID
   * @param {string} text - Text to speak
   */
  async playAIResponse(callId, text) {
    const callSession = this.activeCalls.get(callId);
    if (!callSession) return;

    try {
      callSession.isSpeaking = true;
      
      const audioUrl = await elevenLabsService.textToSpeech(text, {
        optimize_streaming_latency: 4
      });
      
      await this.playAudioToCall(callId, audioUrl);
      
    } catch (error) {
      logger.error(`Play AI response error for ${callId}:`, error);
    }
  }

  /**
   * Play audio through Twilio call
   * @param {string} callId - Call ID
   * @param {string} audioUrl - Audio URL to play
   */
  async playAudioToCall(callId, audioUrl) {
    const callSession = this.activeCalls.get(callId);
    if (!callSession) return;

    try {
      // This would integrate with Twilio's real-time audio streaming
      // For now, we'll use the webhook approach but this is where
      // you'd implement WebRTC or Twilio's MediaStreams API
      
      logger.info(`Playing audio for call ${callId}: ${audioUrl}`);
      
      // Simulate audio playback duration
      setTimeout(() => {
        if (callSession) {
          callSession.isSpeaking = false;
          this.startListening(callId);
        }
      }, 2000); // Estimate based on text length

    } catch (error) {
      logger.error(`Play audio error for ${callId}:`, error);
    }
  }

  /**
   * Handle interruption when user speaks while AI is talking
   * @param {string} callId - Call ID
   */
  async handleInterruption(callId) {
    const callSession = this.activeCalls.get(callId);
    if (!callSession) return;

    try {
      logger.info(`Interruption detected on call ${callId}`);
      
      callSession.interruptionCount++;
      callSession.isSpeaking = false;
      
      // Stop current TTS/audio playback
      // In production, this would stop the actual audio stream
      
      // Clear AI conversation buffer to handle interruption context
      const contextMessage = "I was interrupted. Let me listen to what you're saying.";
      
      this.emit('call:interrupted', {
        callId,
        interruptionCount: callSession.interruptionCount
      });

    } catch (error) {
      logger.error(`Interruption handling error for ${callId}:`, error);
    }
  }

  /**
   * Start listening for user input
   * @param {string} callId - Call ID
   */
  startListening(callId) {
    const callSession = this.activeCalls.get(callId);
    if (!callSession) return;

    callSession.isListening = true;
    callSession.isSpeaking = false;
    
    // In production, this would start capturing audio stream
    logger.info(`Started listening on call ${callId}`);
  }

  /**
   * Play error response
   * @param {string} callId - Call ID
   */
  async playErrorResponse(callId) {
    const errorMessage = "I apologize, I'm having trouble processing that. Could you please repeat?";
    await this.playAIResponse(callId, errorMessage);
  }

  /**
   * End a call session
   * @param {string} callId - Call ID
   * @param {string} reason - End reason
   */
  async endCall(callId, reason = 'completed') {
    const callSession = this.activeCalls.get(callId);
    if (!callSession) return;

    try {
      logger.info(`Ending call ${callId}, reason: ${reason}`);
      
      // Update call record
      const call = await Call.findById(callId);
      if (call) {
        await call.endCall();
      }

      // Clean up resources
      aiService.clearConversationBuffer(callId);
      this.activeCalls.delete(callId);
      this.conversationStates.delete(callId);
      this.audioBuffers.delete(callId);

      // Calculate final metrics
      const metrics = this.getCallMetrics(callId);
      
      this.emit('call:ended', {
        callId,
        reason,
        duration: Date.now() - callSession.startTime.getTime(),
        metrics
      });

    } catch (error) {
      logger.error(`End call error for ${callId}:`, error);
    }
  }

  /**
   * Get call performance metrics
   * @param {string} callId - Call ID
   * @returns {Object} Performance metrics
   */
  getCallMetrics(callId) {
    const callSession = this.activeCalls.get(callId);
    if (!callSession) return null;

    const metrics = callSession.metrics;
    
    return {
      averageResponseTime: this.calculateAverage(metrics.responseTime),
      averageAILatency: this.calculateAverage(metrics.aiLatency),
      averageSTTLatency: this.calculateAverage(metrics.sttLatency),
      averageTTSLatency: this.calculateAverage(metrics.ttsLatency),
      interruptionCount: callSession.interruptionCount,
      messagesProcessed: metrics.responseTime.length,
      under500msResponses: metrics.responseTime.filter(t => t <= 500).length,
      over500msResponses: metrics.responseTime.filter(t => t > 500).length
    };
  }

  /**
   * Calculate average of array
   * @param {Array} arr - Array of numbers
   * @returns {number} Average
   */
  calculateAverage(arr) {
    return arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  }

  /**
   * Get active calls count
   * @returns {number} Active calls count
   */
  getActiveCallsCount() {
    return this.activeCalls.size;
  }

  /**
   * Get all active calls
   * @returns {Array} Active calls array
   */
  getAllActiveCalls() {
    return Array.from(this.activeCalls.entries()).map(([callId, session]) => ({
      callId,
      leadName: session.lead.name,
      status: session.status,
      duration: Date.now() - session.startTime.getTime(),
      isListening: session.isListening,
      isSpeaking: session.isSpeaking,
      interruptionCount: session.interruptionCount
    }));
  }

  /**
   * Setup cleanup intervals
   */
  setupCleanupIntervals() {
    // Clean up old audio files every hour
    setInterval(() => {
      elevenLabsService.cleanupOldAudioFiles(1);
      speechToTextService.cleanupTempFiles(30);
    }, 60 * 60 * 1000);

    // Check for stale calls every minute
    setInterval(() => {
      this.cleanupStaleCalls();
    }, 60 * 1000);
  }

  /**
   * Clean up stale calls (no activity for 5 minutes)
   */
  cleanupStaleCalls() {
    const now = Date.now();
    const staleTimeout = 5 * 60 * 1000; // 5 minutes

    for (const [callId, session] of this.activeCalls.entries()) {
      if (now - session.lastActivity > staleTimeout) {
        logger.warn(`Cleaning up stale call: ${callId}`);
        this.endCall(callId, 'stale');
      }
    }
  }

  /**
   * Get global performance statistics
   * @returns {Object} Global performance stats
   */
  getGlobalPerformanceStats() {
    const allCalls = Array.from(this.activeCalls.values());
    const allResponseTimes = allCalls.flatMap(call => call.metrics.responseTime);
    
    return {
      activeCalls: this.activeCalls.size,
      totalResponsesMeasured: allResponseTimes.length,
      averageResponseTime: this.calculateAverage(allResponseTimes),
      under500msPercentage: allResponseTimes.length > 0 
        ? (allResponseTimes.filter(t => t <= 500).length / allResponseTimes.length) * 100 
        : 0,
      conversationBufferSize: aiService.getActiveConversationsCount()
    };
  }
}

module.exports = new RealtimeCallerService();