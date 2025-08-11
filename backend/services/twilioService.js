const twilio = require('twilio');
const logger = require('../utils/logger');

class TwilioService {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER;
  }

  /**
   * Initiate an outbound call
   * @param {string} toNumber - Phone number to call
   * @param {string} callId - Internal call ID for tracking
   * @returns {Promise<Object>} Twilio call object
   */
  async initiateCall(toNumber, callId) {
    try {
      const call = await this.client.calls.create({
        to: toNumber,
        from: this.fromNumber,
        url: `${process.env.API_BASE_URL}/api/webhooks/twilio/voice?callId=${callId}`,
        statusCallback: `${process.env.API_BASE_URL}/api/webhooks/twilio/status`,
        statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
        statusCallbackMethod: 'POST',
        record: true,
        recordingStatusCallback: `${process.env.API_BASE_URL}/api/webhooks/twilio/recording`,
        timeout: 30,
        machineDetection: 'Enable',
        machineDetectionTimeout: 5
      });

      logger.info(`Twilio call initiated: ${call.sid} to ${toNumber}`);
      return call;
    } catch (error) {
      logger.error('Twilio initiate call error:', error);
      throw new Error(`Failed to initiate call: ${error.message}`);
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
   * Get call recordings
   * @param {string} callSid - Twilio call SID
   * @returns {Promise<Array>} Array of recordings
   */
  async getCallRecordings(callSid) {
    try {
      const recordings = await this.client.recordings.list({
        callSid: callSid
      });
      return recordings;
    } catch (error) {
      logger.error('Twilio get recordings error:', error);
      throw new Error(`Failed to get recordings: ${error.message}`);
    }
  }

  /**
   * Send SMS message
   * @param {string} toNumber - Phone number to send SMS
   * @param {string} message - SMS message content
   * @returns {Promise<Object>} SMS object
   */
  async sendSMS(toNumber, message) {
    try {
      const sms = await this.client.messages.create({
        body: message,
        from: this.fromNumber,
        to: toNumber
      });

      logger.info(`SMS sent: ${sms.sid} to ${toNumber}`);
      return sms;
    } catch (error) {
      logger.error('Twilio send SMS error:', error);
      throw new Error(`Failed to send SMS: ${error.message}`);
    }
  }

  /**
   * Validate phone number
   * @param {string} phoneNumber - Phone number to validate
   * @returns {Promise<Object>} Validation result
   */
  async validatePhoneNumber(phoneNumber) {
    try {
      const lookup = await this.client.lookups.v1.phoneNumbers(phoneNumber).fetch();
      return {
        valid: true,
        formatted: lookup.phoneNumber,
        countryCode: lookup.countryCode,
        carrier: lookup.carrier
      };
    } catch (error) {
      logger.error('Phone number validation error:', error);
      return {
        valid: false,
        error: error.message
      };
    }
  }

  /**
   * Get account usage statistics
   * @returns {Promise<Object>} Usage statistics
   */
  async getUsageStats() {
    try {
      const usage = await this.client.usage.records.list({
        category: 'calls',
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
        endDate: new Date()
      });

      return usage.reduce((stats, record) => {
        stats.totalCalls += parseInt(record.count) || 0;
        stats.totalCost += parseFloat(record.price) || 0;
        stats.totalDuration += parseInt(record.usage) || 0;
        return stats;
      }, { totalCalls: 0, totalCost: 0, totalDuration: 0 });
    } catch (error) {
      logger.error('Twilio usage stats error:', error);
      throw new Error(`Failed to get usage stats: ${error.message}`);
    }
  }
}

module.exports = new TwilioService();