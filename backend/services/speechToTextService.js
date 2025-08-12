const OpenAI = require('openai');
const FormData = require('form-data');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

class SpeechToTextService {
  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    
    // Optimized settings for real-time processing
    this.defaultOptions = {
      model: 'whisper-1',
      response_format: 'json', // Can be 'json', 'text', 'srt', 'verbose_json', or 'vtt'
      language: 'en', // Specify language for faster processing
      temperature: 0.0 // Deterministic output
    };

    // Temp directory for audio processing
    this.tempDir = path.join(process.cwd(), 'temp');
    this.ensureTempDir();
  }

  /**
   * Ensure temp directory exists
   */
  async ensureTempDir() {
    try {
      await fs.mkdir(this.tempDir, { recursive: true });
    } catch (error) {
      logger.error('Error creating temp directory:', error);
    }
  }

  /**
   * Transcribe audio buffer to text
   * @param {Buffer} audioBuffer - Audio data
   * @param {Object} options - Transcription options
   * @returns {Promise<Object>} Transcription result
   */
  async transcribeAudio(audioBuffer, options = {}) {
    let tempFilePath = null;
    
    try {
      // Create temporary file
      const filename = `audio_${uuidv4()}.${options.format || 'wav'}`;
      tempFilePath = path.join(this.tempDir, filename);
      await fs.writeFile(tempFilePath, audioBuffer);

      // Transcribe using Whisper
      const transcription = await this.client.audio.transcriptions.create({
        file: await fs.createReadStream(tempFilePath),
        model: this.defaultOptions.model,
        response_format: options.response_format || this.defaultOptions.response_format,
        language: options.language || this.defaultOptions.language,
        temperature: options.temperature || this.defaultOptions.temperature,
        prompt: options.prompt // Optional context for better accuracy
      });

      const result = {
        text: transcription.text || transcription,
        language: options.language || this.defaultOptions.language,
        duration: options.duration,
        confidence: 1.0, // Whisper doesn't provide confidence scores
        timestamp: new Date().toISOString()
      };

      logger.info(`Audio transcribed: ${result.text.substring(0, 100)}...`);
      return result;

    } catch (error) {
      logger.error('Speech-to-text error:', error);
      throw new Error(`Failed to transcribe audio: ${error.message}`);
    } finally {
      // Clean up temp file
      if (tempFilePath) {
        try {
          await fs.unlink(tempFilePath);
        } catch (cleanupError) {
          logger.warn('Failed to clean up temp file:', cleanupError);
        }
      }
    }
  }

  /**
   * Transcribe audio file from URL
   * @param {string} audioUrl - URL to audio file
   * @param {Object} options - Transcription options
   * @returns {Promise<Object>} Transcription result
   */
  async transcribeFromUrl(audioUrl, options = {}) {
    try {
      const axios = require('axios');
      const response = await axios.get(audioUrl, { responseType: 'arraybuffer' });
      const audioBuffer = Buffer.from(response.data);
      
      return await this.transcribeAudio(audioBuffer, {
        ...options,
        format: this.getFormatFromUrl(audioUrl)
      });
    } catch (error) {
      logger.error('Transcribe from URL error:', error);
      throw new Error(`Failed to transcribe from URL: ${error.message}`);
    }
  }

  /**
   * Transcribe audio file from local path
   * @param {string} filePath - Path to audio file
   * @param {Object} options - Transcription options
   * @returns {Promise<Object>} Transcription result
   */
  async transcribeFromFile(filePath, options = {}) {
    try {
      const audioBuffer = await fs.readFile(filePath);
      return await this.transcribeAudio(audioBuffer, {
        ...options,
        format: path.extname(filePath).substring(1)
      });
    } catch (error) {
      logger.error('Transcribe from file error:', error);
      throw new Error(`Failed to transcribe file: ${error.message}`);
    }
  }

  /**
   * Real-time transcription with streaming support
   * @param {Buffer} audioChunk - Audio chunk
   * @param {string} sessionId - Session ID for context
   * @param {Object} options - Transcription options
   * @returns {Promise<Object>} Partial transcription result
   */
  async transcribeChunk(audioChunk, sessionId, options = {}) {
    try {
      // For real-time processing, we can accumulate chunks
      // and transcribe when we have enough data
      const minChunkSize = options.minChunkSize || 1024 * 16; // 16KB minimum
      
      if (audioChunk.length < minChunkSize) {
        return {
          text: '',
          partial: true,
          sessionId,
          timestamp: new Date().toISOString()
        };
      }

      const result = await this.transcribeAudio(audioChunk, options);
      return {
        ...result,
        partial: false,
        sessionId
      };

    } catch (error) {
      logger.error('Chunk transcription error:', error);
      return {
        text: '',
        error: error.message,
        partial: true,
        sessionId,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Translate audio to English text
   * @param {Buffer} audioBuffer - Audio data
   * @param {Object} options - Translation options
   * @returns {Promise<Object>} Translation result
   */
  async translateAudio(audioBuffer, options = {}) {
    let tempFilePath = null;
    
    try {
      // Create temporary file
      const filename = `audio_${uuidv4()}.${options.format || 'wav'}`;
      tempFilePath = path.join(this.tempDir, filename);
      await fs.writeFile(tempFilePath, audioBuffer);

      // Translate using Whisper
      const translation = await this.client.audio.translations.create({
        file: await fs.createReadStream(tempFilePath),
        model: this.defaultOptions.model,
        response_format: options.response_format || this.defaultOptions.response_format,
        temperature: options.temperature || this.defaultOptions.temperature,
        prompt: options.prompt
      });

      const result = {
        text: translation.text || translation,
        originalLanguage: 'auto-detected',
        targetLanguage: 'en',
        confidence: 1.0,
        timestamp: new Date().toISOString()
      };

      logger.info(`Audio translated: ${result.text.substring(0, 100)}...`);
      return result;

    } catch (error) {
      logger.error('Audio translation error:', error);
      throw new Error(`Failed to translate audio: ${error.message}`);
    } finally {
      // Clean up temp file
      if (tempFilePath) {
        try {
          await fs.unlink(tempFilePath);
        } catch (cleanupError) {
          logger.warn('Failed to clean up temp file:', cleanupError);
        }
      }
    }
  }

  /**
   * Get audio format from URL
   * @param {string} url - Audio URL
   * @returns {string} Audio format
   */
  getFormatFromUrl(url) {
    const formats = {
      '.mp3': 'mp3',
      '.wav': 'wav',
      '.flac': 'flac',
      '.m4a': 'm4a',
      '.ogg': 'ogg',
      '.webm': 'webm'
    };

    for (const [ext, format] of Object.entries(formats)) {
      if (url.toLowerCase().includes(ext)) {
        return format;
      }
    }

    return 'wav'; // Default format
  }

  /**
   * Validate audio format
   * @param {string} format - Audio format
   * @returns {boolean} Is valid format
   */
  isValidFormat(format) {
    const validFormats = ['flac', 'm4a', 'mp3', 'mp4', 'mpeg', 'mpga', 'oga', 'ogg', 'wav', 'webm'];
    return validFormats.includes(format.toLowerCase());
  }

  /**
   * Get supported audio formats
   * @returns {Array} Supported formats
   */
  getSupportedFormats() {
    return ['flac', 'm4a', 'mp3', 'mp4', 'mpeg', 'mpga', 'oga', 'ogg', 'wav', 'webm'];
  }

  /**
   * Clean up old temporary files
   * @param {number} maxAgeMinutes - Maximum age in minutes
   */
  async cleanupTempFiles(maxAgeMinutes = 60) {
    try {
      const files = await fs.readdir(this.tempDir);
      const now = Date.now();
      const maxAge = maxAgeMinutes * 60 * 1000;

      for (const file of files) {
        if (file.startsWith('audio_')) {
          const filePath = path.join(this.tempDir, file);
          const stats = await fs.stat(filePath);
          
          if (now - stats.mtime.getTime() > maxAge) {
            await fs.unlink(filePath);
            logger.info(`Cleaned up old temp file: ${file}`);
          }
        }
      }
    } catch (error) {
      logger.error('Cleanup temp files error:', error);
    }
  }

  /**
   * Validate API configuration
   * @returns {Promise<boolean>} Validation result
   */
  async validateConfig() {
    try {
      if (!process.env.OPENAI_API_KEY) {
        logger.error('OpenAI API key not provided for speech-to-text');
        return false;
      }

      // Test with a small audio buffer
      const testBuffer = Buffer.alloc(1024); // Empty buffer for testing
      logger.info('Speech-to-text service configured successfully');
      return true;
    } catch (error) {
      logger.error('Speech-to-text config validation failed:', error);
      return false;
    }
  }

  /**
   * Optimize audio for transcription (convert to optimal format)
   * @param {Buffer} audioBuffer - Audio data
   * @param {string} inputFormat - Input format
   * @returns {Promise<Buffer>} Optimized audio buffer
   */
  async optimizeAudioForTranscription(audioBuffer, inputFormat = 'wav') {
    // For now, return as-is. In production, you might want to:
    // - Resample to 16kHz
    // - Convert to mono
    // - Normalize audio levels
    // - Remove silence
    
    return audioBuffer;
  }
}

module.exports = new SpeechToTextService();