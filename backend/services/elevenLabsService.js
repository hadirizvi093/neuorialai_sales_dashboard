const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

class ElevenLabsService {
  constructor() {
    this.apiKey = process.env.ELEVENLABS_API_KEY;
    this.baseURL = 'https://api.elevenlabs.io/v1';
    this.voiceId = process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL'; // Default to Bella
    
    // Optimized settings for speed
    this.defaultSettings = {
      model_id: 'eleven_turbo_v2', // Fastest model
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.0,
        use_speaker_boost: true
      }
    };

    // Audio upload directory
    this.audioDir = path.join(process.cwd(), 'uploads', 'audio');
    this.ensureAudioDir();
  }

  /**
   * Ensure audio directory exists
   */
  async ensureAudioDir() {
    try {
      await fs.mkdir(this.audioDir, { recursive: true });
    } catch (error) {
      logger.error('Error creating audio directory:', error);
    }
  }

  /**
   * Convert text to speech with streaming support
   * @param {string} text - Text to convert
   * @param {Object} options - Voice options
   * @returns {Promise<string>} Audio file URL
   */
  async textToSpeech(text, options = {}) {
    try {
      const {
        voiceId = this.voiceId,
        optimize_streaming_latency = 4, // Maximum optimization for speed
        output_format = 'mp3_22050_32'
      } = options;

      const requestBody = {
        text: text,
        model_id: this.defaultSettings.model_id,
        voice_settings: {
          ...this.defaultSettings.voice_settings,
          ...options.voice_settings
        }
      };

      const response = await axios.post(
        `${this.baseURL}/text-to-speech/${voiceId}`,
        requestBody,
        {
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': this.apiKey
          },
          params: {
            optimize_streaming_latency,
            output_format
          },
          responseType: 'arraybuffer',
          timeout: 10000 // 10 second timeout for speed
        }
      );

      // Save audio file
      const filename = `tts_${voiceId}_${Date.now()}.mp3`;
      const filePath = path.join(this.audioDir, filename);
      
      await fs.writeFile(filePath, response.data);

      // Return public URL
      const audioUrl = `${process.env.API_BASE_URL}/uploads/audio/${filename}`;
      
      logger.info(`TTS generated: ${text.substring(0, 50)}... -> ${filename}`);
      return audioUrl;

    } catch (error) {
      logger.error('ElevenLabs TTS error:', error);
      throw new Error(`Failed to generate speech: ${error.message}`);
    }
  }

  /**
   * Stream text to speech for real-time playback
   * @param {string} text - Text to convert
   * @param {Object} options - Voice options
   * @returns {Promise<Stream>} Audio stream
   */
  async streamTextToSpeech(text, options = {}) {
    try {
      const {
        voiceId = this.voiceId,
        optimize_streaming_latency = 4
      } = options;

      const requestBody = {
        text: text,
        model_id: this.defaultSettings.model_id,
        voice_settings: this.defaultSettings.voice_settings
      };

      const response = await axios.post(
        `${this.baseURL}/text-to-speech/${voiceId}/stream`,
        requestBody,
        {
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': this.apiKey
          },
          params: {
            optimize_streaming_latency
          },
          responseType: 'stream',
          timeout: 5000
        }
      );

      logger.info(`TTS streaming: ${text.substring(0, 50)}...`);
      return response.data;

    } catch (error) {
      logger.error('ElevenLabs streaming TTS error:', error);
      throw new Error(`Failed to stream speech: ${error.message}`);
    }
  }

  /**
   * Get available voices
   * @returns {Promise<Array>} Available voices
   */
  async getVoices() {
    try {
      const response = await axios.get(`${this.baseURL}/voices`, {
        headers: {
          'xi-api-key': this.apiKey
        }
      });

      return response.data.voices.map(voice => ({
        id: voice.voice_id,
        name: voice.name,
        category: voice.category,
        description: voice.description,
        labels: voice.labels
      }));

    } catch (error) {
      logger.error('Get voices error:', error);
      throw new Error(`Failed to get voices: ${error.message}`);
    }
  }

  /**
   * Get voice settings for a specific voice
   * @param {string} voiceId - Voice ID
   * @returns {Promise<Object>} Voice settings
   */
  async getVoiceSettings(voiceId = this.voiceId) {
    try {
      const response = await axios.get(
        `${this.baseURL}/voices/${voiceId}/settings`,
        {
          headers: {
            'xi-api-key': this.apiKey
          }
        }
      );

      return response.data;
    } catch (error) {
      logger.error('Get voice settings error:', error);
      throw new Error(`Failed to get voice settings: ${error.message}`);
    }
  }

  /**
   * Get user subscription info
   * @returns {Promise<Object>} User info
   */
  async getUserInfo() {
    try {
      const response = await axios.get(`${this.baseURL}/user`, {
        headers: {
          'xi-api-key': this.apiKey
        }
      });

      return {
        subscription: response.data.subscription,
        charactersUsed: response.data.subscription.character_count,
        charactersLimit: response.data.subscription.character_limit,
        remainingCharacters: response.data.subscription.character_limit - response.data.subscription.character_count
      };
    } catch (error) {
      logger.error('Get user info error:', error);
      throw new Error(`Failed to get user info: ${error.message}`);
    }
  }

  /**
   * Clean up old audio files (run periodically)
   * @param {number} maxAgeHours - Maximum age in hours
   */
  async cleanupOldAudioFiles(maxAgeHours = 24) {
    try {
      const files = await fs.readdir(this.audioDir);
      const now = Date.now();
      const maxAge = maxAgeHours * 60 * 60 * 1000;

      for (const file of files) {
        if (file.startsWith('tts_') && file.endsWith('.mp3')) {
          const filePath = path.join(this.audioDir, file);
          const stats = await fs.stat(filePath);
          
          if (now - stats.mtime.getTime() > maxAge) {
            await fs.unlink(filePath);
            logger.info(`Cleaned up old audio file: ${file}`);
          }
        }
      }
    } catch (error) {
      logger.error('Cleanup audio files error:', error);
    }
  }

  /**
   * Validate API key and configuration
   * @returns {Promise<boolean>} Validation result
   */
  async validateConfig() {
    try {
      if (!this.apiKey) {
        logger.error('ElevenLabs API key not provided');
        return false;
      }

      const userInfo = await this.getUserInfo();
      logger.info(`ElevenLabs config validated. Remaining characters: ${userInfo.remainingCharacters}`);
      return true;
    } catch (error) {
      logger.error('ElevenLabs config validation failed:', error);
      return false;
    }
  }

  /**
   * Convert text to speech with chunking for long text
   * @param {string} text - Text to convert
   * @param {Object} options - Voice options
   * @returns {Promise<Array>} Array of audio URLs
   */
  async textToSpeechChunked(text, options = {}) {
    try {
      const maxChunkLength = 2500; // ElevenLabs character limit
      const chunks = this.chunkText(text, maxChunkLength);
      const audioUrls = [];

      for (const chunk of chunks) {
        const audioUrl = await this.textToSpeech(chunk, options);
        audioUrls.push(audioUrl);
      }

      return audioUrls;
    } catch (error) {
      logger.error('Chunked TTS error:', error);
      throw error;
    }
  }

  /**
   * Split text into chunks
   * @param {string} text - Text to split
   * @param {number} maxLength - Maximum chunk length
   * @returns {Array} Text chunks
   */
  chunkText(text, maxLength) {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim());
    const chunks = [];
    let currentChunk = '';

    for (const sentence of sentences) {
      if (currentChunk.length + sentence.length > maxLength && currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = sentence;
      } else {
        currentChunk += (currentChunk ? '. ' : '') + sentence;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  }
}

module.exports = new ElevenLabsService();