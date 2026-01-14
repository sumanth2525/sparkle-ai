# Sparkle.Ai - Dating & Matrimony Platform

## Project Overview

Sparkle.Ai is a modern dating and matrimony mobile application built with React Native and Expo. The app helps users find their perfect match through an AI-powered matching system.

## Features

### Core Features

1. **User Profiles**
   - Detailed profile creation with photos
   - Personal information (age, location, profession)
   - Education and background details
   - Interests and hobbies
   - Religion and preferences
   - Looking for (Marriage, Serious Relationship, etc.)

2. **Discover & Match**
   - Browse profiles with swipe functionality
   - AI-powered matching algorithm
   - Filter by preferences (age, location, religion, etc.)
   - Search functionality
   - Profile recommendations

3. **Matches**
   - View all matches
   - Super likes feature
   - Liked you section
   - Match history
   - Unread message indicators

4. **Messaging**
   - Real-time chat with matches
   - AI-powered conversation suggestions
   - Rich message types (text, cards, suggestions)
   - Typing indicators
   - Message history

5. **Authentication**
   - Phone number login with OTP
   - Social media login (Google, Facebook)
   - Secure JWT authentication
   - Profile management

## Tech Stack

### Frontend
- React Native 0.81.5
- Expo SDK 54
- React Navigation 6
- Expo Linear Gradient
- Expo Blur
- Vector Icons

### Backend (Ready for Integration)
- Node.js + Express
- PostgreSQL
- Redis (Caching)
- AWS S3 (File Storage)
- JWT Authentication

## App Structure

```
src/
├── navigation/
│   └── AppNavigator.js      # Main navigation
├── screens/
│   ├── LoginScreen.js       # Phone login with OTP
│   ├── OTPScreen.js         # OTP verification
│   ├── HomePage.js          # Dashboard with stats
│   ├── ProfilesScreen.js    # Discover profiles
│   ├── MatchesScreen.js     # View matches
│   ├── ChatScreen.js        # Messaging
│   └── SettingsScreen.js    # Profile settings
└── services/
    └── api.js               # Backend API integration
```

## Navigation Tabs

1. **Home** - Dashboard with quick actions and stats
2. **Discover** - Browse and match with profiles
3. **Matches** - View all your matches
4. **Messages** - Chat with matches
5. **Profile** - Manage your profile and settings

## Design System

### Colors
- **Primary Orange**: #FF6B35 (15% of UI)
- **Secondary Orange**: #F7931E, #FFB84D
- **White**: #FFFFFF (85% of UI)
- **Text**: #333333 (Primary), #666666 (Secondary), #999999 (Tertiary)

### Typography
- Headings: Bold, 20-36px
- Body: Regular, 14-16px
- Labels: 11-12px

## Key Features for Dating/Matrimony

### Profile Matching
- Age range preferences
- Location-based matching
- Religion and cultural preferences
- Education and profession filters
- Interest-based matching

### Communication
- Secure messaging
- AI-powered conversation starters
- Profile sharing in chat
- Read receipts
- Typing indicators

### Safety & Privacy
- Phone verification
- Profile verification
- Report and block features
- Privacy settings
- Secure data storage

## Backend API Endpoints Needed

### Authentication
- `POST /api/auth/send-otp` - Send OTP
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/logout` - Logout

### Profiles
- `GET /api/profiles` - Get recommended profiles
- `GET /api/profiles/:id` - Get profile details
- `POST /api/profiles` - Create/update profile
- `POST /api/profiles/search` - Search profiles
- `POST /api/profiles/filter` - Filter profiles

### Matching
- `POST /api/matches/like` - Like a profile
- `POST /api/matches/super-like` - Super like
- `POST /api/matches/pass` - Pass on profile
- `GET /api/matches` - Get all matches
- `GET /api/matches/liked-you` - Get who liked you

### Messaging
- `GET /api/messages/:matchId` - Get messages
- `POST /api/messages` - Send message
- `GET /api/conversations` - Get conversations

## Future Enhancements

1. Video calling
2. Voice messages
3. Advanced AI matching
4. Premium features
5. Verified profiles
6. Safety features
7. Events and meetups
8. Success stories

## Getting Started

See README.md for setup instructions.

