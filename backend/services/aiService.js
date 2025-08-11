const axios = require('axios');
const logger = require('../utils/logger');

class AIService {
  constructor() {
    this.endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    this.apiKey = process.env.AZURE_OPENAI_API_KEY;
    this.deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;
    this.apiVersion = process.env.AZURE_OPENAI_API_VERSION;
    
    this.client = axios.create({
      baseURL: `${this.endpoint}/openai/deployments/${this.deploymentName}`,
      headers: {
        'api-key': this.apiKey,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });
  }

  /**
   * Generate greeting message for a lead
   * @param {Object} lead - Lead object
   * @returns {Promise<string>} Greeting message
   */
  async generateGreeting(lead) {
    try {
      const prompt = this.buildGreetingPrompt(lead);
      
      const response = await this.client.post(`/chat/completions?api-version=${this.apiVersion}`, {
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
        max_tokens: 150,
        temperature: 0.7,
        top_p: 0.9
      });

      const greeting = response.data.choices[0].message.content.trim();
      logger.info(`AI greeting generated for lead: ${lead.name}`);
      
      return greeting;
    } catch (error) {
      logger.error('AI greeting generation error:', error);
      return this.getFallbackGreeting(lead);
    }
  }

  /**
   * Generate AI response during conversation
   * @param {Array} conversation - Array of conversation messages
   * @param {Object} lead - Lead object
   * @returns {Promise<Object>} AI response with message and qualification data
   */
  async generateResponse(conversation, lead) {
    try {
      const messages = this.buildConversationMessages(conversation, lead);
      
      const response = await this.client.post(`/chat/completions?api-version=${this.apiVersion}`, {
        messages,
        max_tokens: 200,
        temperature: 0.7,
        top_p: 0.9,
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

      const choice = response.data.choices[0];
      let aiResponse = {
        message: choice.message.content?.trim() || '',
        qualificationScore: undefined,
        shouldEndCall: false
      };

      // Handle function calls for qualification scoring
      if (choice.message.function_call) {
        try {
          const functionArgs = JSON.parse(choice.message.function_call.arguments);
          aiResponse.qualificationScore = functionArgs.score;
          aiResponse.shouldEndCall = functionArgs.shouldEndCall || false;
          aiResponse.reasoning = functionArgs.reasoning;
        } catch (parseError) {
          logger.error('Function call parsing error:', parseError);
        }
      }

      // If no message content, generate a fallback
      if (!aiResponse.message) {
        aiResponse.message = this.getFallbackResponse();
      }

      logger.info(`AI response generated with score: ${aiResponse.qualificationScore}`);
      
      return aiResponse;
    } catch (error) {
      logger.error('AI response generation error:', error);
      return {
        message: this.getFallbackResponse(),
        qualificationScore: undefined,
        shouldEndCall: false
      };
    }
  }

  /**
   * Analyze conversation sentiment
   * @param {Array} conversation - Conversation messages
   * @returns {Promise<Object>} Sentiment analysis
   */
  async analyzeSentiment(conversation) {
    try {
      const conversationText = conversation
        .filter(msg => msg.speaker === 'prospect')
        .map(msg => msg.message)
        .join(' ');

      const response = await this.client.post(`/chat/completions?api-version=${this.apiVersion}`, {
        messages: [
          {
            role: 'system',
            content: 'Analyze the sentiment of the following conversation. Respond with a JSON object containing "sentiment" (positive/neutral/negative) and "score" (-1 to 1).'
          },
          {
            role: 'user',
            content: conversationText
          }
        ],
        max_tokens: 100,
        temperature: 0.3
      });

      const analysis = JSON.parse(response.data.choices[0].message.content);
      return analysis;
    } catch (error) {
      logger.error('Sentiment analysis error:', error);
      return { sentiment: 'neutral', score: 0 };
    }
  }

  /**
   * Build system prompt for AI agent
   * @returns {string} System prompt
   */
  getSystemPrompt() {
    return `You are Sam, a professional AI sales agent for Neuorial, a company that provides AI automation solutions for businesses. Your goal is to qualify leads through natural conversation.

Key objectives:
1. Build rapport and establish trust
2. Identify pain points related to manual processes, inefficiencies, or operational challenges
3. Qualify budget (minimum $10K annual budget)
4. Determine timeline (prefer 1-6 months)
5. Confirm decision-making authority
6. Schedule follow-up if qualified

Conversation style:
- Professional but friendly
- Ask open-ended questions
- Listen actively and respond to their specific needs
- Don't be pushy - focus on understanding their business
- Keep responses concise (1-2 sentences max)
- Use their name when appropriate

Qualification scoring:
- Budget discussion: 30 points
- Timeline urgency: 25 points  
- Decision maker: 20 points
- Pain points identified: 15 points
- Company size/fit: 10 points

Call the update_qualification_score function when you have enough information to score the lead. End the call when you've either qualified them (60+ score) or determined they're not a fit.`;
  }

  /**
   * Build greeting prompt
   * @param {Object} lead - Lead object
   * @returns {string} Greeting prompt
   */
  buildGreetingPrompt(lead) {
    return `Generate a professional cold call opening for:
Name: ${lead.name}
Company: ${lead.company || 'their business'}
Industry: ${lead.industry || 'unknown'}

The greeting should:
- Introduce yourself as Sam from Neuorial
- Mention you're calling about AI automation solutions
- Ask if it's a good time to chat (2-3 minutes)
- Be warm but respectful of their time
- Keep it under 30 words`;
  }

  /**
   * Build conversation messages for AI context
   * @param {Array} conversation - Conversation history
   * @param {Object} lead - Lead object
   * @returns {Array} Formatted messages for AI
   */
  buildConversationMessages(conversation, lead) {
    const messages = [
      {
        role: 'system',
        content: this.getSystemPrompt()
      },
      {
        role: 'user',
        content: `Lead context: ${lead.name} from ${lead.company || 'unknown company'}, Industry: ${lead.industry || 'unknown'}`
      }
    ];

    // Add conversation history
    conversation.forEach(msg => {
      messages.push({
        role: msg.speaker === 'ai' ? 'assistant' : 'user',
        content: msg.message
      });
    });

    return messages;
  }

  /**
   * Get fallback greeting when AI fails
   * @param {Object} lead - Lead object
   * @returns {string} Fallback greeting
   */
  getFallbackGreeting(lead) {
    return `Hi ${lead.name}, this is Sam from Neuorial. I'm calling to discuss how AI automation could help streamline your business operations. Do you have a couple of minutes to chat?`;
  }

  /**
   * Get fallback response when AI fails
   * @returns {string} Fallback response
   */
  getFallbackResponse() {
    return "I understand. Could you tell me more about your current business challenges?";
  }

  /**
   * Calculate qualification score based on conversation
   * @param {Array} conversation - Conversation messages
   * @returns {number} Qualification score 0-100
   */
  calculateQualificationScore(conversation) {
    let score = 0;
    const conversationText = conversation.map(msg => msg.message.toLowerCase()).join(' ');

    // Budget indicators (30 points)
    const budgetKeywords = ['budget', 'cost', 'price', 'invest', 'spend', 'afford', 'thousand', 'million'];
    if (budgetKeywords.some(keyword => conversationText.includes(keyword))) {
      score += 30;
    }

    // Timeline indicators (25 points)
    const timelineKeywords = ['soon', 'immediately', 'month', 'quarter', 'year', 'timeline', 'when', 'urgent'];
    if (timelineKeywords.some(keyword => conversationText.includes(keyword))) {
      score += 25;
    }

    // Decision maker indicators (20 points)
    const decisionKeywords = ['decision', 'decide', 'approve', 'authorize', 'ceo', 'owner', 'manager', 'director'];
    if (decisionKeywords.some(keyword => conversationText.includes(keyword))) {
      score += 20;
    }

    // Pain point indicators (15 points)
    const painKeywords = ['problem', 'issue', 'challenge', 'difficult', 'manual', 'inefficient', 'time-consuming'];
    if (painKeywords.some(keyword => conversationText.includes(keyword))) {
      score += 15;
    }

    // Company size indicators (10 points)
    const sizeKeywords = ['employees', 'team', 'staff', 'large', 'growing', 'expanding'];
    if (sizeKeywords.some(keyword => conversationText.includes(keyword))) {
      score += 10;
    }

    return Math.min(100, score);
  }
}

module.exports = new AIService();