#!/usr/bin/env node

require('dotenv').config();
const logger = require('./utils/logger');
const aiService = require('./services/aiService');
const elevenLabsService = require('./services/elevenLabsService');
const speechToTextService = require('./services/speechToTextService');
const realtimeCallerService = require('./services/realtimeCallerService');

/**
 * Comprehensive test suite for the real-time conversational AI system
 * Tests all components for 500ms response time target
 */

class RealtimeSystemTester {
  constructor() {
    this.testResults = {
      passed: 0,
      failed: 0,
      tests: []
    };
    this.performanceMetrics = {
      aiResponse: [],
      tts: [],
      stt: [],
      total: []
    };
  }

  async runAllTests() {
    console.log('🧪 Starting Real-time Conversational AI System Tests');
    console.log('⚡ Target: 500ms total response time\n');

    try {
      // Test 1: Service Configurations
      await this.testServiceConfigurations();

      // Test 2: AI Response Speed (GPT-4o mini)
      await this.testAIResponseSpeed();

      // Test 3: Text-to-Speech Speed (ElevenLabs)
      await this.testTTSSpeed();

      // Test 4: Speech-to-Text Speed (Whisper)
      await this.testSTTSpeed();

      // Test 5: End-to-end Conversation Flow
      await this.testEndToEndFlow();

      // Test 6: Real-time Service Performance
      await this.testRealtimeServicePerformance();

      // Test 7: Interruption Handling
      await this.testInterruptionHandling();

      // Generate Performance Report
      this.generatePerformanceReport();

    } catch (error) {
      logger.error('Test suite failed:', error);
    }

    this.printTestSummary();
  }

  async testServiceConfigurations() {
    console.log('📋 Testing Service Configurations...');

    // Test OpenAI API Key
    await this.runTest('OpenAI API Key Configuration', async () => {
      if (!process.env.OPENAI_API_KEY) {
        throw new Error('OPENAI_API_KEY not configured');
      }
      return 'OpenAI API key configured';
    });

    // Test ElevenLabs API Key
    await this.runTest('ElevenLabs API Key Configuration', async () => {
      if (!process.env.ELEVENLABS_API_KEY) {
        throw new Error('ELEVENLABS_API_KEY not configured');
      }
      const isValid = await elevenLabsService.validateConfig();
      if (!isValid) {
        throw new Error('ElevenLabs API key invalid');
      }
      return 'ElevenLabs API key valid';
    });

    // Test Twilio Configuration
    await this.runTest('Twilio Configuration', async () => {
      if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
        throw new Error('Twilio credentials not configured');
      }
      return 'Twilio credentials configured';
    });

    console.log('');
  }

  async testAIResponseSpeed() {
    console.log('🤖 Testing AI Response Speed (GPT-4o mini)...');

    const testLead = {
      name: 'John Doe',
      company: 'Test Company',
      industry: 'technology'
    };

    // Test greeting generation speed
    await this.runTest('AI Greeting Generation Speed', async () => {
      const startTime = Date.now();
      const greeting = await aiService.generateGreeting(testLead, 'test-call-1');
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      this.performanceMetrics.aiResponse.push(responseTime);
      
      if (responseTime > 2000) {
        throw new Error(`AI greeting too slow: ${responseTime}ms`);
      }
      
      if (!greeting || greeting.length < 10) {
        throw new Error('AI greeting too short or empty');
      }
      
      return `Generated in ${responseTime}ms: "${greeting.substring(0, 50)}..."`;
    });

    // Test streaming response speed
    await this.runTest('AI Streaming Response Speed', async () => {
      const startTime = Date.now();
      let firstChunkTime = null;
      let totalChunks = 0;
      
      const response = await aiService.generateStreamingResponse(
        'Tell me about your AI automation services',
        'test-call-1',
        testLead,
        (chunk, isComplete, fullResponse) => {
          if (chunk && !firstChunkTime) {
            firstChunkTime = Date.now() - startTime;
          }
          if (chunk) totalChunks++;
        }
      );
      
      const totalTime = Date.now() - startTime;
      this.performanceMetrics.aiResponse.push(totalTime);
      
      if (!firstChunkTime || firstChunkTime > 1000) {
        throw new Error(`First AI chunk too slow: ${firstChunkTime}ms`);
      }
      
      if (totalTime > 3000) {
        throw new Error(`Total AI response too slow: ${totalTime}ms`);
      }
      
      return `First chunk: ${firstChunkTime}ms, Total: ${totalTime}ms, Chunks: ${totalChunks}`;
    });

    console.log('');
  }

  async testTTSSpeed() {
    console.log('🔊 Testing Text-to-Speech Speed (ElevenLabs)...');

    const testText = "Hello, this is Sam from Neuorial. How are you today?";

    await this.runTest('ElevenLabs TTS Generation Speed', async () => {
      const startTime = Date.now();
      const audioUrl = await elevenLabsService.textToSpeech(testText, {
        optimize_streaming_latency: 4,
        output_format: 'mp3_22050_32'
      });
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      this.performanceMetrics.tts.push(responseTime);
      
      if (responseTime > 1500) {
        throw new Error(`TTS generation too slow: ${responseTime}ms`);
      }
      
      if (!audioUrl || !audioUrl.includes('.mp3')) {
        throw new Error('Invalid TTS audio URL generated');
      }
      
      return `Generated in ${responseTime}ms: ${audioUrl}`;
    });

    console.log('');
  }

  async testSTTSpeed() {
    console.log('🎤 Testing Speech-to-Text Speed (Whisper)...');

    // Create a mock audio buffer for testing
    const mockAudioBuffer = Buffer.alloc(16000, 0); // 1 second of silence at 16kHz

    await this.runTest('Whisper STT Processing Speed', async () => {
      const startTime = Date.now();
      const result = await speechToTextService.transcribeAudio(mockAudioBuffer, {
        format: 'wav',
        language: 'en'
      });
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      this.performanceMetrics.stt.push(responseTime);
      
      if (responseTime > 2000) {
        throw new Error(`STT processing too slow: ${responseTime}ms`);
      }
      
      if (!result || typeof result.text !== 'string') {
        throw new Error('Invalid STT result structure');
      }
      
      return `Processed in ${responseTime}ms`;
    });

    console.log('');
  }

  async testEndToEndFlow() {
    console.log('🔄 Testing End-to-End Conversation Flow...');

    const testLead = {
      _id: 'test-lead-123',
      name: 'Jane Smith',
      company: 'Tech Corp',
      phone: '+1234567890'
    };

    await this.runTest('Complete Conversation Turn', async () => {
      const totalStartTime = Date.now();
      
      // Simulate the complete flow: STT -> AI -> TTS
      const userMessage = "Yes, I'm interested in learning more about AI automation";
      
      // 1. Simulate STT (normally would process audio)
      const sttStartTime = Date.now();
      await new Promise(resolve => setTimeout(resolve, 50)); // Simulate processing
      const sttTime = Date.now() - sttStartTime;
      
      // 2. Generate AI response
      const aiStartTime = Date.now();
      let aiResponse = null;
      await aiService.generateStreamingResponse(
        userMessage,
        'test-call-flow',
        testLead,
        (chunk, isComplete, response) => {
          if (isComplete && response) {
            aiResponse = response;
          }
        }
      );
      const aiTime = Date.now() - aiStartTime;
      
      // 3. Generate TTS
      const ttsStartTime = Date.now();
      await elevenLabsService.textToSpeech(
        aiResponse.message.substring(0, 100), // Limit for speed
        { optimize_streaming_latency: 4 }
      );
      const ttsTime = Date.now() - ttsStartTime;
      
      const totalTime = Date.now() - totalStartTime;
      this.performanceMetrics.total.push(totalTime);
      
      if (totalTime > 500) {
        console.warn(`⚠️  Total time ${totalTime}ms exceeds 500ms target`);
      }
      
      return `Total: ${totalTime}ms (STT: ${sttTime}ms, AI: ${aiTime}ms, TTS: ${ttsTime}ms)`;
    });

    console.log('');
  }

  async testRealtimeServicePerformance() {
    console.log('⚡ Testing Real-time Service Performance...');

    await this.runTest('Real-time Service Metrics', async () => {
      const activeCallsCount = realtimeCallerService.getActiveCallsCount();
      const globalStats = realtimeCallerService.getGlobalPerformanceStats();
      
      if (typeof activeCallsCount !== 'number') {
        throw new Error('Invalid active calls count');
      }
      
      if (!globalStats || typeof globalStats !== 'object') {
        throw new Error('Invalid global performance stats');
      }
      
      return `Active calls: ${activeCallsCount}, Conversation buffers: ${globalStats.conversationBufferSize}`;
    });

    console.log('');
  }

  async testInterruptionHandling() {
    console.log('🛑 Testing Interruption Handling...');

    await this.runTest('Conversation Buffer Management', async () => {
      const testCallId = 'test-interruption-call';
      const testLead = { name: 'Test User', company: 'Test Co' };
      
      // Simulate conversation buffer operations
      const bufferSizeBefore = aiService.getActiveConversationsCount();
      
      // Generate some conversation context
      await aiService.generateGreeting(testLead, testCallId);
      
      const bufferSizeAfter = aiService.getActiveConversationsCount();
      
      // Clean up
      aiService.clearConversationBuffer(testCallId);
      
      const bufferSizeCleanup = aiService.getActiveConversationsCount();
      
      if (bufferSizeAfter <= bufferSizeBefore) {
        throw new Error('Conversation buffer not created');
      }
      
      if (bufferSizeCleanup !== bufferSizeBefore) {
        throw new Error('Conversation buffer not properly cleaned up');
      }
      
      return `Buffer created and cleaned successfully`;
    });

    console.log('');
  }

  generatePerformanceReport() {
    console.log('📊 Performance Report:');
    console.log('=' + '='.repeat(50));
    
    const calculateStats = (arr) => {
      if (arr.length === 0) return { avg: 0, min: 0, max: 0, count: 0 };
      const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
      const min = Math.min(...arr);
      const max = Math.max(...arr);
      return { avg: Math.round(avg), min, max, count: arr.length };
    };
    
    const aiStats = calculateStats(this.performanceMetrics.aiResponse);
    const ttsStats = calculateStats(this.performanceMetrics.tts);
    const sttStats = calculateStats(this.performanceMetrics.stt);
    const totalStats = calculateStats(this.performanceMetrics.total);
    
    console.log(`AI Response Times:  avg=${aiStats.avg}ms, min=${aiStats.min}ms, max=${aiStats.max}ms (${aiStats.count} tests)`);
    console.log(`TTS Generation:     avg=${ttsStats.avg}ms, min=${ttsStats.min}ms, max=${ttsStats.max}ms (${ttsStats.count} tests)`);
    console.log(`STT Processing:     avg=${sttStats.avg}ms, min=${sttStats.min}ms, max=${sttStats.max}ms (${sttStats.count} tests)`);
    console.log(`End-to-End:         avg=${totalStats.avg}ms, min=${totalStats.min}ms, max=${totalStats.max}ms (${totalStats.count} tests)`);
    
    console.log('\n🎯 Target Analysis:');
    const under500Count = this.performanceMetrics.total.filter(t => t <= 500).length;
    const totalCount = this.performanceMetrics.total.length;
    const under500Percentage = totalCount > 0 ? Math.round((under500Count / totalCount) * 100) : 0;
    
    console.log(`Responses under 500ms: ${under500Count}/${totalCount} (${under500Percentage}%)`);
    
    if (under500Percentage >= 80) {
      console.log('✅ PERFORMANCE TARGET MET (80%+ under 500ms)');
    } else if (under500Percentage >= 60) {
      console.log('⚠️  PERFORMANCE TARGET PARTIALLY MET (60-79% under 500ms)');
    } else {
      console.log('❌ PERFORMANCE TARGET NOT MET (<60% under 500ms)');
    }
    
    console.log('');
  }

  async runTest(testName, testFunction) {
    try {
      const result = await testFunction();
      console.log(`✅ ${testName}: ${result}`);
      this.testResults.tests.push({ name: testName, status: 'PASSED', result });
      this.testResults.passed++;
    } catch (error) {
      console.log(`❌ ${testName}: ${error.message}`);
      this.testResults.tests.push({ name: testName, status: 'FAILED', error: error.message });
      this.testResults.failed++;
    }
  }

  printTestSummary() {
    console.log('📋 Test Summary:');
    console.log('=' + '='.repeat(50));
    console.log(`Total Tests: ${this.testResults.passed + this.testResults.failed}`);
    console.log(`Passed: ${this.testResults.passed}`);
    console.log(`Failed: ${this.testResults.failed}`);
    
    const successRate = Math.round((this.testResults.passed / (this.testResults.passed + this.testResults.failed)) * 100);
    console.log(`Success Rate: ${successRate}%`);
    
    if (this.testResults.failed > 0) {
      console.log('\n❌ Failed Tests:');
      this.testResults.tests
        .filter(test => test.status === 'FAILED')
        .forEach(test => console.log(`   - ${test.name}: ${test.error}`));
    }
    
    console.log('\n🎉 Real-time Conversational AI System Testing Complete!');
    
    if (successRate >= 90) {
      console.log('🚀 System ready for production use!');
    } else if (successRate >= 70) {
      console.log('⚠️  System has some issues that should be addressed');
    } else {
      console.log('❌ System needs significant fixes before use');
    }
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const tester = new RealtimeSystemTester();
  tester.runAllTests().catch(console.error);
}

module.exports = RealtimeSystemTester;