# Neuorial Backend API

A comprehensive Node.js backend for the Neuorial AI-powered cold calling dashboard.

## 🚀 Features

- **User Authentication & Authorization** - JWT-based auth with role-based access control
- **Lead Management System** - Complete CRUD operations with advanced filtering
- **Twilio Integration** - Programmatic calling with real-time webhooks
- **Azure OpenAI Integration** - GPT-4 powered conversational AI
- **Azure Speech Services** - Text-to-speech and speech-to-text
- **Real-time Updates** - Socket.IO for live dashboard updates
- **Data Export** - CSV and Excel export functionality
- **Comprehensive Logging** - Winston-based logging system
- **Rate Limiting** - Protection against API abuse
- **Input Validation** - Joi and express-validator for data validation

## 📋 Prerequisites

- Node.js (v16.0.0 or higher)
- MongoDB (v4.4 or higher)
- Twilio Account with phone number
- Azure OpenAI Service deployment
- Azure Speech Services subscription

## 🛠️ Installation

1. **Clone and setup:**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Configuration:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your actual credentials:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/neuorial
   
   # JWT
   JWT_SECRET=your-super-secret-jwt-key-here
   
   # Twilio
   TWILIO_ACCOUNT_SID=your-twilio-account-sid
   TWILIO_AUTH_TOKEN=your-twilio-auth-token
   TWILIO_PHONE_NUMBER=+1234567890
   
   # Azure OpenAI
   AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
   AZURE_OPENAI_API_KEY=your-azure-openai-api-key
   AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4
   
   # Azure Speech
   AZURE_SPEECH_KEY=your-azure-speech-key
   AZURE_SPEECH_REGION=eastus
   ```

3. **Database Setup:**
   ```bash
   # Start MongoDB (if running locally)
   mongod
   
   # Seed database with sample data
   npm run seed
   ```

4. **Start the server:**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | User login | Public |
| GET | `/api/auth/me` | Get current user | Private |
| PUT | `/api/auth/profile` | Update profile | Private |
| PUT | `/api/auth/password` | Change password | Private |
| POST | `/api/auth/logout` | User logout | Private |

### Lead Management Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/leads` | Get all leads (filtered/paginated) | Private |
| GET | `/api/leads/qualified` | Get qualified leads (60%+ score) | Private |
| GET | `/api/leads/due` | Get leads due for calling | Private |
| GET | `/api/leads/export` | Export leads (CSV/Excel) | Private |
| GET | `/api/leads/:id` | Get single lead | Private |
| POST | `/api/leads` | Create new lead | Private |
| PUT | `/api/leads/:id` | Update lead | Private |
| DELETE | `/api/leads/:id` | Delete lead | Manager/Admin |
| POST | `/api/leads/:id/assign` | Assign lead to user | Manager/Admin |
| POST | `/api/leads/:id/schedule` | Schedule next call | Private |
| POST | `/api/leads/bulk` | Bulk operations | Manager/Admin |

### Call Management Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/calls` | Get all calls (filtered/paginated) | Private |
| GET | `/api/calls/active` | Get active calls | Private |
| GET | `/api/calls/analytics` | Get call analytics | Private |
| GET | `/api/calls/:id` | Get single call | Private |
| GET | `/api/calls/:id/transcript` | Get call transcript | Private |
| POST | `/api/calls/initiate` | Initiate new call | Private |
| POST | `/api/calls/:id/end` | End active call | Private |
| PUT | `/api/calls/:id/notes` | Update call notes | Private |
| POST | `/api/calls/:id/qualification` | Update qualification data | Private |
| DELETE | `/api/calls/:id` | Delete call record | Admin |

### Metrics Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/metrics/realtime` | Get real-time metrics | Private |
| GET | `/api/metrics/dashboard` | Get dashboard metrics | Private |
| GET | `/api/metrics/performance` | Get performance chart data | Private |
| GET | `/api/metrics/calls` | Get call metrics | Private |
| GET | `/api/metrics/leads` | Get lead metrics | Private |

### Admin Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/admin/dashboard` | Get admin dashboard data | Admin |
| GET | `/api/admin/users` | Get all users | Admin |
| PUT | `/api/admin/users/:id/role` | Update user role | Admin |
| PUT | `/api/admin/users/:id/status` | Update user status | Admin |
| GET | `/api/admin/system/health` | Get system health | Admin |
| GET | `/api/admin/calls/overview` | Get calls overview | Admin |
| POST | `/api/admin/system/backup` | Trigger backup | Admin |

### Webhook Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/webhooks/twilio/voice` | Twilio voice webhook | Public |
| POST | `/api/webhooks/twilio/status` | Twilio status webhook | Public |
| POST | `/api/webhooks/twilio/recording` | Twilio recording webhook | Public |

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 👥 User Roles

- **admin**: Full system access, user management
- **manager**: Lead and call management, team oversight
- **rep**: Assigned leads and calls only
- **user**: Basic access

## 📊 Real-time Features

The backend provides real-time updates via Socket.IO for:

- Live call monitoring
- Lead qualification updates
- System metrics
- Notifications

Connect to the WebSocket at: `ws://localhost:3000`

## 🔧 Configuration

### Twilio Setup
1. Create Twilio account and get credentials
2. Purchase a phone number
3. Configure webhooks to point to your backend

### Azure OpenAI Setup
1. Create Azure OpenAI resource
2. Deploy GPT-4 model
3. Get endpoint and API key

### Azure Speech Setup
1. Create Speech Services resource
2. Get subscription key and region

## 🚀 Deployment

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/neuorial
JWT_SECRET=your-production-jwt-secret
# ... other production credentials
```

### Docker Deployment
```bash
# Build image
docker build -t neuorial-backend .

# Run container
docker run -p 3000:3000 --env-file .env neuorial-backend
```

## 📝 Sample Data

Run the seed script to populate the database with sample data:

```bash
npm run seed
```

This creates:
- Admin user: `admin@neuorial.com` / `Admin123!`
- Manager: `manager@neuorial.com` / `Manager123!`
- Sales reps: `rep1@neuorial.com` / `Rep123!`
- Sample leads and call records

## 🔍 Testing

```bash
# Run tests
npm test

# Test specific endpoint
curl -X GET http://localhost:3000/health
```

## 📋 Monitoring

- Health check: `GET /health`
- Logs: `./logs/combined.log` and `./logs/error.log`
- Real-time metrics via Socket.IO

## 🤝 Integration with Frontend

The backend is designed to work seamlessly with the React frontend. Key integration points:

1. **Authentication**: JWT tokens for secure API access
2. **Real-time Updates**: Socket.IO for live dashboard updates
3. **Data Synchronization**: RESTful APIs for all CRUD operations
4. **File Exports**: Direct download endpoints for CSV/Excel exports

## 🛡️ Security Features

- Helmet.js for security headers
- Rate limiting to prevent abuse
- Input validation and sanitization
- JWT token expiration
- Role-based access control
- Secure password hashing with bcrypt

## 📞 Call Flow

1. **Initiate Call**: POST to `/api/calls/initiate`
2. **Twilio Webhook**: Receives call events
3. **AI Processing**: Azure OpenAI generates responses
4. **Speech Conversion**: Azure Speech Services for TTS/STT
5. **Real-time Updates**: Socket.IO broadcasts call status
6. **Call Completion**: Automatic scoring and lead updates

## 🔧 Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   - Check MongoDB is running
   - Verify connection string in `.env`

2. **Twilio Webhooks Not Working**
   - Ensure webhook URLs are publicly accessible
   - Check Twilio console for webhook errors

3. **Azure Services Failing**
   - Verify API keys and endpoints
   - Check Azure service quotas

### Debug Mode
Set `LOG_LEVEL=debug` in `.env` for detailed logging.

## 📈 Performance

- MongoDB indexes for optimized queries
- Connection pooling for database efficiency
- Compression middleware for reduced bandwidth
- Efficient aggregation pipelines for analytics

## 🔄 Data Flow

```
Frontend → API → Database
    ↓
Twilio ← Webhooks ← AI Services
    ↓
Real-time Updates → Socket.IO → Frontend
```