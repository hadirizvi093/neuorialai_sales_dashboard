const axios = require('axios');
const logger = require('../utils/logger');

class SpeechService {
  constructor() {
    this.speechKey = process.env.AZURE_SPEECH_KEY;
    this.speechRegion = process.env.AZURE_SPEECH_REGION;
    this.baseUrl = `https://${this.speechRegion}.tts.speech.microsoft.com`;
  }

  /**
   * Convert text to speech using Azure Speech Services
   * @param {string} text - Text to convert to speech
   * @param {Object} options - Voice options
   * @returns {Promise<string>} Audio URL or base64 audio data
   */
  async textToSpeech(text, options = {}) {
    try {
      const {
        voice = 'en-US-JennyNeural',
        rate = '0%',
        pitch = '0%',
        volume = '100%'
      } = options;

      // Build SSML
      const ssml = `
        <speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">
          <voice name="${voice}">
            <prosody rate="${rate}" pitch="${pitch}" volume="${volume}">
              ${this.escapeXml(text)}
            </prosody>
          </voice>
        </speak>
      `;

      const response = await axios.post(
        `${this.baseUrl}/cognitiveservices/v1`,
        ssml,
        {
          headers: {
            'Ocp-Apim-Subscription-Key': this.speechKey,
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3'
          },
          responseType: 'arraybuffer'
        }
      );

      // In production, you'd save this to cloud storage and return URL
      // For now, we'll return a placeholder URL
      const audioUrl = await this.saveAudioFile(response.data);
      
      logger.info(`Text-to-speech conversion completed for text: ${text.substring(0, 50)}...`);
      return audioUrl;
    } catch (error) {
      logger.error('Text-to-speech error:', error);
      throw new Error(`Failed to convert text to speech: ${error.message}`);
    }
  }

  /**
   * Convert speech to text using Azure Speech Services
   * @param {Buffer} audioBuffer - Audio data buffer
   * @param {Object} options - Recognition options
   * @returns {Promise<string>} Transcribed text
   */
  async speechToText(audioBuffer, options = {}) {
    try {
      const {
        language = 'en-US',
        format = 'wav'
      } = options;

      const response = await axios.post(
        `https://${this.speechRegion}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1`,
        audioBuffer,
        {
          headers: {
            'Ocp-Apim-Subscription-Key': this.speechKey,
            'Content-Type': `audio/${format}; codecs=audio/pcm; samplerate=16000`
          },
          params: {
            language: language,
            format: 'detailed'
          }
        }
      );

      const transcription = response.data.DisplayText || '';
      logger.info(`Speech-to-text conversion completed: ${transcription.substring(0, 50)}...`);
      
      return transcription;
    } catch (error) {
      logger.error('Speech-to-text error:', error);
      throw new Error(`Failed to convert speech to text: ${error.message}`);
    }
  }

  /**
   * Save audio file and return URL
   * @param {Buffer} audioData - Audio data buffer
   * @returns {Promise<string>} Audio file URL
   */
  async saveAudioFile(audioData) {
    try {
      // In production, save to cloud storage (AWS S3, Azure Blob, etc.)
      // For development, return a mock URL that Twilio can access
      const filename = `audio_${Date.now()}.mp3`;
      const audioUrl = `${process.env.API_BASE_URL}/audio/${filename}`;
      
      // TODO: Implement actual file storage
      // For now, return a placeholder that won't break Twilio
      return 'https://demo.twilio.com/docs/classic.mp3';
    } catch (error) {
      logger.error('Save audio file error:', error);
      throw error;
    }
  }

  /**
   * Escape XML characters for SSML
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
   */
  escapeXml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  /**
   * Get available voices
   * @returns {Promise<Array>} Available voices
   */
  async getAvailableVoices() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/cognitiveservices/voices/list`,
        {
          headers: {
            'Ocp-Apim-Subscription-Key': this.speechKey
          }
        }
      );

      return response.data.filter(voice => 
        voice.Locale.startsWith('en-') && 
        voice.VoiceType === 'Neural'
      );
    } catch (error) {
      logger.error('Get available voices error:', error);
      return [];
    }
  }
}

module.exports = new SpeechService();