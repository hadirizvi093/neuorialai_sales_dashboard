const twilio = require('twilio');
const logger = require('../utils/logger');

class TwilioService {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER;
    this.baseUrl = process.env.API_BASE_URL || 'https://your-app.ngrok.io';
  }

  /**
   * Initiate an outbound call optimized for real-time conversation
   * @param {string} toNumber - Phone number to call
   * @param {string} callId - Internal call ID for tracking
   * @param {Object} options - Additional call options
   * @returns {Promise<Object>} Twilio call object
   */
  async initiateCall(toNumber, callId, options = {}) {
    try {
      const callParams = {
        to: toNumber,
        from: this.fromNumber,
        url: `${this.baseUrl}/api/webhooks/twilio/voice?callId=${callId}`,
        statusCallback: `${this.baseUrl}/api/webhooks/twilio/status`,
        statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed', 'failed'],
        statusCallbackMethod: 'POST',
        
        // Optimized settings for real-time conversation
        record: true,
        recordingChannels: 'dual',
        recordingStatusCallback: `${this.baseUrl}/api/webhooks/twilio/recording`,
        recordingStatusCallbackMethod: 'POST',
        
        // Reduced timeout for faster connection
        timeout: 20,
        
        // Machine detection optimized for speed
        machineDetection: 'DetectMessageEnd',
        machineDetectionTimeout: 3, // Reduced from 5 seconds
        machineDetectionSpeechThreshold: 2000,
        machineDetectionSpeechEndThreshold: 1000,
        machineDetectionSilenceTimeout: 2000,
        
        // Enable Twilio's enhanced features for better call quality
        answerOnBridge: false, // Answer immediately for faster connection
        
        ...options
      };

      const call = await this.client.calls.create(callParams);

      logger.info(`Twilio call initiated: ${call.sid} to ${toNumber} (callId: ${callId})`);
      return call;
    } catch (error) {
      logger.error('Twilio initiate call error:', error);
      throw new Error(`Failed to initiate call: ${error.message}`);
    }
  }

  /**
   * Update an active call (for real-time control)
   * @param {string} callSid - Twilio call SID
   * @param {Object} updates - Updates to apply
   * @returns {Promise<Object>} Updated call object
   */
  async updateCall(callSid, updates) {
    try {
      const call = await this.client.calls(callSid).update(updates);
      logger.info(`Twilio call updated: ${callSid}`);
      return call;
    } catch (error) {
      logger.error('Twilio update call error:', error);
      throw new Error(`Failed to update call: ${error.message}`);
    }
  }

  /**
   * End an active call
   * @param {string} callSid - Twilio call SID
   * @returns {Promise<Object>} Updated call object
   */
  async endCall(callSid) {
    try {
      const call = await this.client.calls(callSid).update({
        status: 'completed'
      });

      logger.info(`Twilio call ended: ${callSid}`);
      return call;
    } catch (error) {
      logger.error('Twilio end call error:', error);
      throw new Error(`Failed to end call: ${error.message}`);
    }
  }

  /**
   * Create a conference for real-time audio handling
   * @param {string} callId - Internal call ID
   * @param {Object} options - Conference options
   * @returns {Promise<Object>} Conference object
   */
  async createConference(callId, options = {}) {
    try {
      const conferenceOptions = {
        uniqueName: `conference_${callId}`,
        statusCallback: `${this.baseUrl}/api/webhooks/twilio/conference-status`,
        statusCallbackMethod: 'POST',
        statusCallbackEvent: ['start', 'end', 'join', 'leave', 'mute', 'hold'],
        record: 'record-from-start',
        recordingChannels: 'dual',
        recordingStatusCallback: `${this.baseUrl}/api/webhooks/twilio/recording`,
        recordingStatusCallbackMethod: 'POST',
        ...options
      };

      // Conferences are created implicitly when first participant joins
      // This method sets up the parameters for when it gets created
      return {
        uniqueName: conferenceOptions.uniqueName,
        options: conferenceOptions
      };
    } catch (error) {
      logger.error('Create conference error:', error);
      throw new Error(`Failed to create conference: ${error.message}`);
    }
  }

  /**
   * Get call details from Twilio
   * @param {string} callSid - Twilio call SID
   * @returns {Promise<Object>} Call details
   */
  async getCallDetails(callSid) {
    try {
      const call = await this.client.calls(callSid).fetch();
      return call;
    } catch (error) {
      logger.error('Twilio get call details error:', error);
      throw new Error(`Failed to get call details: ${error.message}`);
    }
  }

  /**
   * Get call recordings with enhanced details
   * @param {string} callSid - Twilio call SID
   * @returns {Promise<Array>} Array of recordings
   */
  async getCallRecordings(callSid) {
    try {
      const recordings = await this.client.recordings.list({
        callSid: callSid
      });
      
      // Enhance recordings with additional metadata
      const enhancedRecordings = recordings.map(recording => ({
        sid: recording.sid,
        callSid: recording.callSid,
        status: recording.status,
        duration: recording.duration,
        channels: recording.channels,
        source: recording.source,
        price: recording.price,
        priceUnit: recording.priceUnit,
        uri: recording.uri,
        encryptionDetails: recording.encryptionDetails,
        dateCreated: recording.dateCreated,
        dateUpdated: recording.dateUpdated,
        mediaUrl: `https://api.twilio.com${recording.uri.replace('.json', '.mp3')}`
      }));

      return enhancedRecordings;
    } catch (error) {
      logger.error('Twilio get recordings error:', error);
      throw new Error(`Failed to get recordings: ${error.message}`);
    }
  }

  /**
   * Send SMS message with enhanced error handling
   * @param {string} toNumber - Phone number to send SMS
   * @param {string} message - SMS message content
   * @param {Object} options - Additional SMS options
   * @returns {Promise<Object>} SMS object
   */
  async sendSMS(toNumber, message, options = {}) {
    try {
      const smsParams = {
        body: message,
        from: this.fromNumber,
        to: toNumber,
        statusCallback: `${this.baseUrl}/api/webhooks/twilio/sms-status`,
        ...options
      };

      const sms = await this.client.messages.create(smsParams);

      logger.info(`SMS sent: ${sms.sid} to ${toNumber}`);
      return sms;
    } catch (error) {
      logger.error('Twilio send SMS error:', error);
      throw new Error(`Failed to send SMS: ${error.message}`);
    }
  }

  /**
   * Validate phone number with carrier lookup
   * @param {string} phoneNumber - Phone number to validate
   * @param {boolean} includeCarrierInfo - Include carrier information
   * @returns {Promise<Object>} Validation result
   */
  async validatePhoneNumber(phoneNumber, includeCarrierInfo = true) {
    try {
      const lookupParams = includeCarrierInfo 
        ? { type: ['carrier'] }
        : {};

      const lookup = await this.client.lookups.v1
        .phoneNumbers(phoneNumber)
        .fetch(lookupParams);
      
      return {
        valid: true,
        phoneNumber: lookup.phoneNumber,
        nationalFormat: lookup.nationalFormat,
        countryCode: lookup.countryCode,
        url: lookup.url,
        carrier: lookup.carrier || null
      };
    } catch (error) {
      logger.error('Phone number validation error:', error);
      return {
        valid: false,
        error: error.message,
        code: error.code
      };
    }
  }

  /**
   * Get account usage statistics with detailed breakdown
   * @param {Object} options - Usage query options
   * @returns {Promise<Object>} Usage statistics
   */
  async getUsageStats(options = {}) {
    try {
      const {
        category = 'calls',
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
        endDate = new Date(),
        granularity = 'daily'
      } = options;

      const usage = await this.client.usage.records.list({
        category,
        startDate,
        endDate,
        granularity
      });

      const stats = usage.reduce((acc, record) => {
        acc.totalCalls += parseInt(record.count) || 0;
        acc.totalCost += parseFloat(record.price) || 0;
        acc.totalDuration += parseInt(record.usage) || 0;
        
        // Track by date for trends
        const date = record.startDate.toISOString().split('T')[0];
        if (!acc.dailyStats[date]) {
          acc.dailyStats[date] = { calls: 0, cost: 0, duration: 0 };
        }
        acc.dailyStats[date].calls += parseInt(record.count) || 0;
        acc.dailyStats[date].cost += parseFloat(record.price) || 0;
        acc.dailyStats[date].duration += parseInt(record.usage) || 0;
        
        return acc;
      }, { 
        totalCalls: 0, 
        totalCost: 0, 
        totalDuration: 0,
        dailyStats: {},
        period: { startDate, endDate }
      });

      // Calculate averages
      stats.averageCostPerCall = stats.totalCalls > 0 ? stats.totalCost / stats.totalCalls : 0;
      stats.averageDurationPerCall = stats.totalCalls > 0 ? stats.totalDuration / stats.totalCalls : 0;

      return stats;
    } catch (error) {
      logger.error('Twilio usage stats error:', error);
      throw new Error(`Failed to get usage stats: ${error.message}`);
    }
  }

  /**
   * List active calls
   * @returns {Promise<Array>} Array of active calls
   */
  async getActiveCalls() {
    try {
      const calls = await this.client.calls.list({
        status: 'in-progress'
      });

      return calls.map(call => ({
        sid: call.sid,
        from: call.from,
        to: call.to,
        status: call.status,
        direction: call.direction,
        dateCreated: call.dateCreated,
        duration: call.duration,
        price: call.price,
        priceUnit: call.priceUnit
      }));
    } catch (error) {
      logger.error('Get active calls error:', error);
      throw new Error(`Failed to get active calls: ${error.message}`);
    }
  }

  /**
   * Create TwiML response for real-time conversation
   * @param {Object} options - TwiML options
   * @returns {string} TwiML XML string
   */
  createRealtimeTwiML(options = {}) {
    const {
      callId,
      action = 'continue',
      timeout = 3,
      speechTimeout = 'auto',
      enhanced = true,
      speechModel = 'experimental_conversations'
    } = options;

    const twiml = new twilio.twiml.VoiceResponse();
    
    if (options.say) {
      twiml.say({ 
        voice: 'Polly.Joanna',
        ...options.sayOptions 
      }, options.say);
    }

    if (options.play) {
      twiml.play(options.play);
    }

    if (options.gather !== false) {
      const gather = twiml.gather({
        action: `${this.baseUrl}/api/webhooks/twilio/voice?callId=${callId}&action=${action}`,
        method: 'POST',
        timeout,
        speechTimeout,
        enhanced,
        speechModel,
        profanityFilter: false, // Allow all speech for better accuracy
        ...options.gatherOptions
      });

      if (options.gatherPrompt) {
        gather.say({ voice: 'Polly.Joanna' }, options.gatherPrompt);
      }
    }

    if (options.redirect) {
      twiml.redirect(options.redirect);
    }

    if (options.hangup) {
      twiml.hangup();
    }

    return twiml.toString();
  }

  /**
   * Validate Twilio webhook signature
   * @param {string} signature - X-Twilio-Signature header
   * @param {string} url - Request URL
   * @param {Object} params - Request parameters
   * @returns {boolean} Signature is valid
   */
  validateWebhookSignature(signature, url, params) {
    try {
      return twilio.validateRequest(
        process.env.TWILIO_AUTH_TOKEN,
        signature,
        url,
        params
      );
    } catch (error) {
      logger.error('Webhook signature validation error:', error);
      return false;
    }
  }
}

module.exports = new TwilioService();