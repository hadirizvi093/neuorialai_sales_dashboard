const logger = require('../utils/logger');

const azureConfig = {
  openai: {
    endpoint: process.env.AZURE_OPENAI_ENDPOINT,
    apiKey: process.env.AZURE_OPENAI_API_KEY,
    deploymentName: process.env.AZURE_OPENAI_DEPLOYMENT_NAME,
    apiVersion: process.env.AZURE_OPENAI_API_VERSION || '2024-02-15-preview',
    
    // Model settings
    modelSettings: {
      maxTokens: 200,
      temperature: 0.7,
      topP: 0.9,
      frequencyPenalty: 0.1,
      presencePenalty: 0.1
    }
  },
  
  speech: {
    key: process.env.AZURE_SPEECH_KEY,
    region: process.env.AZURE_SPEECH_REGION,
    
    // Speech settings
    speechSettings: {
      voice: 'en-US-JennyNeural',
      outputFormat: 'audio-16khz-128kbitrate-mono-mp3',
      rate: '0%',
      pitch: '0%',
      volume: '100%'
    },
    
    // Recognition settings
    recognitionSettings: {
      language: 'en-US',
      format: 'detailed',
      profanityFilter: 'masked'
    }
  }
};

// Validate Azure configuration
const validateAzureConfig = () => {
  const requiredOpenAI = ['endpoint', 'apiKey', 'deploymentName'];
  const requiredSpeech = ['key', 'region'];
  
  const missingOpenAI = requiredOpenAI.filter(key => !azureConfig.openai[key]);
  const missingSpeech = requiredSpeech.filter(key => !azureConfig.speech[key]);
  
  if (missingOpenAI.length > 0) {
    logger.error(`Missing Azure OpenAI configuration: ${missingOpenAI.join(', ')}`);
    return false;
  }
  
  if (missingSpeech.length > 0) {
    logger.error(`Missing Azure Speech configuration: ${missingSpeech.join(', ')}`);
    return false;
  }
  
  logger.info('Azure configuration validated successfully');
  return true;
};

module.exports = {
  azureConfig,
  validateAzureConfig
};