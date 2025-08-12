const OpenAI = require('openai');
const logger = require('../utils/logger');

class AIService {
  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    this.model = 'gpt-4o-mini';
    
    // Real-time optimization settings
    this.streamingEnabled = true;
    this.maxTokens = 150; // Reduced for faster responses
    this.temperature = 0.7;
    this.conversationBuffer = new Map(); // Store conversation context by call ID
  }

  /**
   * Generate greeting message for a lead with streaming support
   * @param {Object} lead - Lead object
   * @param {string} callId - Call ID for context tracking
   * @returns {Promise<string>} Greeting message
   */
  async generateGreeting(lead, callId) {
    try {
      const prompt = this.buildGreetingPrompt(lead);
      
      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: this.getSystemPrompt()
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        stream: false // Keep greeting simple and fast
      });

      const greeting = completion.choices[0].message.content.trim();
      
      // Initialize conversation buffer for this call
      this.conversationBuffer.set(callId, [{
        role: 'system',
        content: this.getSystemPrompt()
      }, {
        role: 'assistant',
        content: greeting
      }]);

      logger.info(`AI greeting generated for lead: ${lead.name} (${callId})`);
      return greeting;
    } catch (error) {
      logger.error('AI greeting generation error:', error);
      return this.getFallbackGreeting(lead);
    }
  }

  /**
   * Generate AI response with streaming for real-time conversation
   * @param {string} userMessage - User's message
   * @param {string} callId - Call ID for context
   * @param {Object} lead - Lead object
   * @param {Function} onStream - Callback for streaming chunks
   * @returns {Promise<Object>} AI response with qualification data
   */
  async generateStreamingResponse(userMessage, callId, lead, onStream) {
    try {
      // Get conversation history
      let messages = this.conversationBuffer.get(callId) || [
        { role: 'system', content: this.getSystemPrompt() }
      ];
      
      // Add user message
      messages.push({ role: 'user', content: userMessage });
      
      // Keep only last 10 messages to maintain context while staying fast
      if (messages.length > 11) { // Keep system prompt + 10 messages
        messages = [messages[0]].concat(messages.slice(-10));
      }

      let fullResponse = '';
      let qualificationScore = undefined;
      let shouldEndCall = false;

      const stream = await this.client.chat.completions.create({
        model: this.model,
        messages: messages,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        stream: true,
        functions: [
          {
            name: 'update_qualification_score',
            description: 'Update the lead qualification score based on conversation',
            parameters: {
              type: 'object',
              properties: {
                score: {
                  type: 'number',
                  description: 'Qualification score from 0-100'
                },
                reasoning: {
                  type: 'string',
                  description: 'Reasoning for the score'
                },
                shouldEndCall: {
                  type: 'boolean',
                  description: 'Whether the call should be ended'
                }
              },
              required: ['score', 'reasoning']
            }
          }
        ],
        function_call: 'auto'
      });

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta;
        
        if (delta?.content) {
          fullResponse += delta.content;
          if (onStream) {
            onStream(delta.content, false); // Send streaming chunk
          }
        }

        if (delta?.function_call) {
          try {
            const functionArgs = JSON.parse(delta.function_call.arguments || '{}');
            qualificationScore = functionArgs.score;
            shouldEndCall = functionArgs.shouldEndCall || false;
          } catch (parseError) {
            logger.error('Function call parsing error:', parseError);
          }
        }

        // Check for completion
        if (chunk.choices[0]?.finish_reason === 'stop' || chunk.choices[0]?.finish_reason === 'function_call') {
          break;
        }
      }

      // Update conversation buffer
      messages.push({ role: 'assistant', content: fullResponse });
      this.conversationBuffer.set(callId, messages);

      const aiResponse = {
        message: fullResponse || this.getFallbackResponse(),
        qualificationScore,
        shouldEndCall,
        isComplete: true
      };

      if (onStream) {
        onStream(null, true, aiResponse); // Signal completion
      }

      logger.info(`AI streaming response generated for call ${callId}, score: ${qualificationScore}`);
      return aiResponse;
      
    } catch (error) {
      logger.error('AI streaming response error:', error);
      const fallbackResponse = {
        message: this.getFallbackResponse(),
        qualificationScore: undefined,
        shouldEndCall: false,
        isComplete: true
      };
      
      if (onStream) {
        onStream(null, true, fallbackResponse);
      }
      
      return fallbackResponse;
    }
  }

  /**
   * Generate non-streaming response for compatibility
   * @param {Array} conversation - Array of conversation messages
   * @param {Object} lead - Lead object
   * @returns {Promise<Object>} AI response with qualification data
   */
  async generateResponse(conversation, lead, callId = null) {
    const userMessage = conversation[conversation.length - 1]?.message || '';
    return this.generateStreamingResponse(userMessage, callId || 'default', lead);
  }

  /**
   * Clear conversation buffer for a call
   * @param {string} callId - Call ID to clear
   */
  clearConversationBuffer(callId) {
    this.conversationBuffer.delete(callId);
  }

  /**
   * Get conversation buffer size (for monitoring)
   * @returns {number} Number of active conversations
   */
  getActiveConversationsCount() {
    return this.conversationBuffer.size;
  }

  /**
   * Build system prompt for AI agent (optimized for real-time)
   * @returns {string} System prompt
   */
  getSystemPrompt() {
    return `You are Sam, a professional AI sales agent for Neuorial. Your goal is to qualify leads through natural, conversational dialogue.

Key objectives:
1. Build rapport quickly and naturally
2. Identify pain points (manual processes, inefficiencies)
3. Qualify budget (minimum $10K annually)
4. Determine timeline (1-6 months preferred)
5. Confirm decision-making authority
6. Schedule follow-up if qualified

Conversation rules:
- Keep responses under 25 words for real-time flow
- Ask ONE question at a time
- Listen actively and respond naturally
- Don't sound robotic or pushy
- Use their name occasionally
- Handle interruptions gracefully

Qualification scoring (call function when appropriate):
- Budget discussion: 30 points
- Timeline urgency: 25 points  
- Decision maker: 20 points
- Pain points: 15 points
- Company fit: 10 points

End call at 60+ score (qualified) or clear disqualification.`;
  }

  /**
   * Build greeting prompt
   * @param {Object} lead - Lead object
   * @returns {string} Greeting prompt
   */
  buildGreetingPrompt(lead) {
    return `Generate a warm, natural cold call opening for ${lead.name}${lead.company ? ' from ' + lead.company : ''}. 

Requirements:
- Introduce yourself as Sam from Neuorial
- Mention AI automation solutions briefly
- Ask if it's a good time for a 2-3 minute chat
- Keep it conversational and under 20 words
- Don't sound scripted or robotic`;
  }

  /**
   * Get fallback greeting when AI fails
   * @param {Object} lead - Lead object
   * @returns {string} Fallback greeting
   */
  getFallbackGreeting(lead) {
    return `Hi ${lead.name}, this is Sam from Neuorial. I'm calling about AI automation solutions that could help your business. Is this a good time for a quick chat?`;
  }

  /**
   * Get fallback response when AI fails
   * @returns {string} Fallback response
   */
  getFallbackResponse() {
    return "I understand. Could you tell me more about your current challenges?";
  }

  /**
   * Analyze conversation sentiment (kept for compatibility)
   * @param {Array} conversation - Conversation messages
   * @returns {Promise<Object>} Sentiment analysis
   */
  async analyzeSentiment(conversation) {
    try {
      const conversationText = conversation
        .filter(msg => msg.speaker === 'prospect')
        .map(msg => msg.message)
        .join(' ');

      if (!conversationText) {
        return { sentiment: 'neutral', score: 0 };
      }

      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'Analyze sentiment. Respond with JSON: {"sentiment": "positive/neutral/negative", "score": -1 to 1}'
          },
          {
            role: 'user',
            content: conversationText
          }
        ],
        max_tokens: 50,
        temperature: 0.3
      });

      const analysis = JSON.parse(response.choices[0].message.content);
      return analysis;
    } catch (error) {
      logger.error('Sentiment analysis error:', error);
      return { sentiment: 'neutral', score: 0 };
    }
  }
}

module.exports = new AIService();