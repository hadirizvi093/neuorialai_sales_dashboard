const logger = require('../utils/logger');

const twilioConfig = {
  accountSid: process.env.TWILIO_ACCOUNT_SID,
  authToken: process.env.TWILIO_AUTH_TOKEN,
  phoneNumber: process.env.TWILIO_PHONE_NUMBER,
  webhookUrl: process.env.TWILIO_WEBHOOK_URL,
  
  // Call settings
  callSettings: {
    timeout: 30,
    machineDetection: 'Enable',
    machineDetectionTimeout: 5,
    record: true,
    recordingChannels: 'dual',
    recordingStatusCallback: `${process.env.API_BASE_URL}/api/webhooks/twilio/recording`
  },
  
  // Voice settings
  voiceSettings: {
    voice: 'alice',
    language: 'en-US'
  }
};

// Validate Twilio configuration
const validateTwilioConfig = () => {
  const required = ['accountSid', 'authToken', 'phoneNumber'];
  const missing = required.filter(key => !twilioConfig[key]);
  
  if (missing.length > 0) {
    logger.error(`Missing Twilio configuration: ${missing.join(', ')}`);
    return false;
  }
  
  logger.info('Twilio configuration validated successfully');
  return true;
};

module.exports = {
  twilioConfig,
  validateTwilioConfig
};