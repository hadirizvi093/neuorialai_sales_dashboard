# Neuorial Real-time Conversational AI Backend

A high-performance Node.js backend for AI-powered cold calling with real-time conversation capabilities, targeting **500ms response times** for human-like interactions.

## 🚀 Key Features

- **Real-time Conversational AI** - GPT-4o mini powered conversations with streaming responses
- **Ultra-low Latency** - 500ms target response time from speech to speech
- **Advanced Speech Processing** - OpenAI Whisper (STT) + ElevenLabs (TTS)
- **Interruption Handling** - Natural conversation flow with human-like interruptions
- **Performance Monitoring** - Real-time metrics and performance tracking
- **Scalable Architecture** - Event-driven design for multiple concurrent calls

## 🏗️ Architecture Overview

### Core Services
- **Real-time Caller Service** - Orchestrates the entire conversation flow
- **AI Service** - GPT-4o mini integration with streaming responses
- **Speech-to-Text Service** - OpenAI Whisper for accurate transcription
- **ElevenLabs Service** - High-quality, low-latency text-to-speech
- **Twilio Service** - Voice communication infrastructure

### Performance Targets
- **Total Response Time**: ≤ 500ms (speech-to-speech)
- **AI Response**: ≤ 200ms (first chunk)
- **TTS Generation**: ≤ 150ms
- **STT Processing**: ≤ 150ms

## 📋 Prerequisites

- Node.js (v16.0.0 or higher)
- MongoDB (v4.4 or higher)
- **API Keys Required:**
  - OpenAI API key (for GPT-4o mini + Whisper)
  - ElevenLabs API key (for TTS)
  - Twilio Account (SID, Auth Token, Phone Number)

## 🛠️ Installation & Setup

1. **Install Dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Configuration:**
   ```bash
   cp .env.example .env
   ```

3. **Configure API Keys in `.env`:**
   ```env
   # OpenAI Configuration (GPT-4o mini + Whisper)
   OPENAI_API_KEY=sk-your-openai-api-key-here

   # ElevenLabs Configuration (TTS)
   ELEVENLABS_API_KEY=your-elevenlabs-api-key-here
   ELEVENLABS_VOICE_ID=EXAVITQu4vr4xnSDxMaL

   # Twilio Configuration (Voice calls)
   TWILIO_ACCOUNT_SID=your-twilio-account-sid
   TWILIO_AUTH_TOKEN=your-twilio-auth-token
   TWILIO_PHONE_NUMBER=+1234567890

   # Performance Settings
   TARGET_RESPONSE_TIME_MS=500
   ENABLE_PERFORMANCE_MONITORING=true
   ```

4. **Database Setup:**
   ```bash
   # Start MongoDB (if running locally)
   mongod

   # Seed database with sample data
   npm run seed
   ```

5. **Start the Server:**
   ```bash
   # Development mode with real-time monitoring
   npm run dev

   # Production mode
   npm start
   ```

## 🧪 Testing the System

Run the comprehensive test suite to validate performance:

```bash
node test-realtime-system.js
```

The test suite validates:
- ✅ API configurations
- ⚡ Response time targets
- 🤖 AI conversation quality
- 🔊 Speech service performance
- 🔄 End-to-end conversation flow
- 🛑 Interruption handling

## 📊 Performance Monitoring

### Real-time Metrics Dashboard
Access performance metrics at:
- **Health Check**: `GET /health`
- **Global Performance**: `GET /api/calls/performance/global`
- **Individual Call Metrics**: `GET /api/calls/:id/metrics`

### WebSocket Events
The system emits real-time events for monitoring:
```javascript
socket.on('call:started', (data) => { /* Call initiated */ });
socket.on('call:update', (data) => { /* Real-time updates */ });
socket.on('call:interrupted', (data) => { /* User interruption */ });
socket.on('performance:stats', (data) => { /* Performance metrics */ });
```

## 🔧 API Endpoints

### Call Management
```
POST   /api/calls/initiate          # Start new call
GET    /api/calls/active            # Get active calls + metrics
GET    /api/calls/:id               # Get call details + real-time data
POST   /api/calls/:id/end           # End active call
GET    /api/calls/:id/transcript    # Get conversation transcript
GET    /api/calls/:id/metrics       # Get call performance metrics
```

### Real-time Webhooks
```
POST   /api/webhooks/twilio/voice   # Twilio voice events
POST   /api/webhooks/twilio/status  # Call status updates
POST   /api/webhooks/twilio/recording  # Recording webhooks
```

### Performance Monitoring
```
GET    /api/calls/analytics         # Call analytics + performance
GET    /api/calls/performance/global  # Global performance stats
GET    /health                      # System health + service status
```

## 🎯 Conversation Flow

```
📞 Call Initiated
    ↓
🎤 User Speaks → 🤖 AI Processes → 🔊 AI Responds
    ↓              (≤ 200ms)         (≤ 150ms)
📝 Whisper STT                   ElevenLabs TTS
   (≤ 150ms)                         ↓
    ↓                          📞 Audio Played
🧠 GPT-4o mini                       ↓
   Streaming                    🔄 Repeat Cycle
```

### Interruption Handling
- **Real-time Detection**: Audio monitoring detects user speech during AI response
- **Immediate Stop**: AI speech stops instantly
- **Context Preservation**: Conversation context maintained
- **Natural Flow**: AI acknowledges interruption and continues naturally

## 📈 Performance Optimization

### Configuration Options
```env
# Audio Processing
AUDIO_CHUNK_SIZE=8000              # ~500ms chunks
TTS_OPTIMIZE_LATENCY=4             # Maximum ElevenLabs optimization
STT_LANGUAGE=en                    # Pre-specify language for speed

# Real-time Features
TARGET_RESPONSE_TIME_MS=500        # Performance target
ENABLE_PERFORMANCE_MONITORING=true # Track all metrics
CLEANUP_INTERVAL_MINUTES=60        # Resource cleanup frequency
```

### Monitoring Alerts
The system automatically logs warnings when:
- Response times exceed 500ms
- API calls fail or timeout
- Memory/resource usage is high
- Service configurations are invalid

## 🚨 Error Handling & Fallbacks

### AI Service Fallbacks
- **Primary**: GPT-4o mini streaming
- **Fallback**: Simple pre-defined responses
- **Error Recovery**: Automatic retry with exponential backoff

### Speech Service Fallbacks  
- **TTS Primary**: ElevenLabs optimized
- **TTS Fallback**: Twilio's built-in TTS
- **STT Primary**: OpenAI Whisper
- **STT Fallback**: Twilio's speech recognition

## 🔐 Security & Rate Limiting

- **JWT Authentication**: All API endpoints protected
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Webhook Validation**: Twilio signature verification
- **Data Encryption**: All sensitive data encrypted at rest
- **CORS Protection**: Configurable origin restrictions

## 📝 Logging & Debugging

### Log Levels
```bash
# Development
LOG_LEVEL=debug VERBOSE_LOGGING=true npm run dev

# Production  
LOG_LEVEL=info npm start
```

### Log Files
- `logs/combined.log` - All application logs
- `logs/error.log` - Error logs only
- Console output includes real-time performance metrics

## 🚀 Production Deployment

### Required Environment Variables
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://your-production-mongo
API_BASE_URL=https://your-domain.com
```

### Performance Monitoring
- Enable `ENABLE_PERFORMANCE_MONITORING=true`
- Monitor `/health` endpoint for service status
- Set up alerts for response times > 500ms

### Scaling Considerations
- Horizontal scaling supported via stateless design
- Redis recommended for session storage in multi-instance deployments
- Load balancer should support WebSocket upgrades

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Run tests: `node test-realtime-system.js`
4. Ensure all tests pass and performance targets are met
5. Commit changes: `git commit -m 'Add amazing feature'`
6. Push to branch: `git push origin feature/amazing-feature`
7. Submit pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**🎯 Performance First**: This system is optimized for real-time human-like conversations with a 500ms response time target. Every component is designed for speed and reliability.