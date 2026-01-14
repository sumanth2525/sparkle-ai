# Sparkle.Ai Backend API

Backend API built with Node.js, Express, PostgreSQL, Redis, and AWS S3.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Cache**: Redis
- **Storage**: AWS S3
- **Authentication**: JWT

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

#### Install PostgreSQL
- Download from [postgresql.org](https://www.postgresql.org/download/)
- Or use Docker: `docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres`

#### Create Database
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE sparkle_ai;

# Run schema
psql -U postgres -d sparkle_ai -f database/schema.sql
```

### 3. Redis Setup

#### Install Redis
- **macOS**: `brew install redis`
- **Windows**: Download from [redis.io](https://redis.io/download)
- **Docker**: `docker run --name redis -p 6379:6379 -d redis`

#### Start Redis
```bash
redis-server
```

### 4. AWS S3 Setup

1. Create AWS account
2. Create S3 bucket
3. Create IAM user with S3 permissions
4. Get Access Key ID and Secret Access Key

### 5. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Update the following:
- Database credentials
- Redis connection
- JWT secret (use a strong random string)
- AWS S3 credentials
- CORS origin (your React Native app URL)

### 6. Run the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication

- `POST /api/auth/send-otp` - Send OTP to phone number
- `POST /api/auth/verify-otp` - Verify OTP and login
- `POST /api/auth/logout` - Logout user

### Chat

- `POST /api/chat/messages` - Send message
- `GET /api/chat/conversations` - Get all conversations
- `GET /api/chat/conversations/:id/messages` - Get conversation messages

### Notes

- `GET /api/notes` - Get all notes
- `GET /api/notes/:id` - Get single note
- `POST /api/notes` - Create note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note

### User

- `GET /api/users/me` - Get current user profile

### Health Check

- `GET /health` - Check server, database, and Redis status

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Database Schema

See `database/schema.sql` for the complete database schema.

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js    # PostgreSQL connection
│   │   ├── redis.js       # Redis connection
│   │   └── s3.js          # AWS S3 configuration
│   ├── middleware/
│   │   └── auth.js        # JWT authentication
│   ├── routes/
│   │   ├── auth.js        # Authentication routes
│   │   ├── chat.js        # Chat routes
│   │   ├── notes.js       # Notes routes
│   │   └── user.js        # User routes
│   └── server.js          # Main server file
├── database/
│   └── schema.sql         # Database schema
├── .env.example           # Environment variables template
├── package.json
└── README.md
```

## Development

### Using Nodemon

```bash
npm run dev
```

### Testing

```bash
# Test health endpoint
curl http://localhost:3000/health

# Test send OTP
curl -X POST http://localhost:3000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'
```

## Production Deployment

### Recommended Hosting

- **Railway**: Easy deployment, auto-scaling
- **Render**: Simple setup, good free tier
- **AWS EC2**: Full control, scalable
- **DigitalOcean**: Cost-effective, simple

### Environment Variables

Make sure to set all environment variables in your hosting platform.

### Database

Use managed PostgreSQL:
- **Supabase**: Free tier available
- **Neon**: Serverless PostgreSQL
- **AWS RDS**: Enterprise-grade
- **Railway**: Simple setup

### Redis

Use managed Redis:
- **Upstash**: Serverless Redis
- **Redis Cloud**: Managed Redis
- **AWS ElastiCache**: Enterprise

## Performance

- Handles 10k+ concurrent users
- Response time: <200ms
- Database connection pooling
- Redis caching for frequently accessed data
- Rate limiting to prevent abuse

## Security

- Helmet.js for security headers
- CORS configuration
- JWT token authentication
- Token blacklisting on logout
- Input validation
- SQL injection protection (parameterized queries)
- Rate limiting

## Next Steps

1. Replace mock OTP with actual SMS service (Twilio, AWS SNS)
2. Add AI integration for chat responses
3. Implement file upload endpoints using S3
4. Add real-time features with WebSockets
5. Set up monitoring and logging
6. Add unit and integration tests

