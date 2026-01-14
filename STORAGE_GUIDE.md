# Local Storage Guide - Sparkle.Ai

## Overview

This app uses two storage mechanisms for different types of data:

### 1. **SecureStore** (Expo SecureStore)
- **Purpose**: Sensitive data (auth tokens, passwords)
- **Storage Limit**: ~2KB per item
- **Platforms**: iOS (Keychain), Android (EncryptedSharedPreferences), Web (Not available)
- **Best For**: 
  - Authentication tokens
  - Refresh tokens
  - User phone numbers
  - Any sensitive credentials

### 2. **AsyncStorage** (React Native AsyncStorage)
- **Purpose**: General app data (non-sensitive)
- **Storage Limits**:
  - **iOS**: ~10MB total
  - **Android**: ~6MB total
  - **Web**: ~5-10MB (varies by browser)
- **Best For**:
  - User profile data
  - App settings
  - Cached matches
  - Cached messages
  - Cached profiles
  - Insights data
  - Filter preferences

## Storage Capacity Estimates

### What Can Be Stored:

#### SecureStore (2KB per item):
- ✅ Auth tokens (~500 bytes)
- ✅ Refresh tokens (~500 bytes)
- ✅ Phone numbers (~20 bytes)
- ❌ Large data (use AsyncStorage instead)

#### AsyncStorage (6-10MB total):
- ✅ User profile (~5-10KB)
- ✅ 100 matches (~50-100KB)
- ✅ 1000 messages (~200-500KB)
- ✅ 50 profiles (~100-200KB)
- ✅ Insights data (~10-20KB)
- ✅ Settings (~1-2KB)
- ✅ Filters (~1KB)

**Total Estimated Usage**: ~500KB - 1MB for typical usage

## Usage Examples

### Storing Auth Token (Secure)
```javascript
import { authStorage } from './services/storage';

// Store token after login
await authStorage.setToken('your-jwt-token');

// Get token for API calls
const token = await authStorage.getToken();

// Remove token on logout
await authStorage.removeToken();
```

### Storing User Profile (AsyncStorage)
```javascript
import { userStorage } from './services/storage';

// Store user profile
await userStorage.setProfile({
  id: 1,
  name: 'John Doe',
  email: 'john@example.com',
  // ... other profile data
});

// Get user profile
const profile = await userStorage.getProfile();
```

### Caching Matches
```javascript
import { cacheStorage } from './services/storage';

// Store matches with automatic expiration
await cacheStorage.setMatches(matchesArray);

// Get cached matches (returns null if expired)
const cachedMatches = await cacheStorage.getMatches();
```

### Caching Messages
```javascript
import { cacheStorage } from './services/storage';

// Store messages for a specific match
await cacheStorage.setMessages(matchId, messagesArray);

// Get cached messages
const cachedMessages = await cacheStorage.getMessages(matchId);
```

## Cache Expiration

Caches automatically expire after:
- **Matches**: 5 minutes
- **Messages**: 1 hour
- **Profiles**: 10 minutes
- **Insights**: 30 minutes

## Storage Management

### Check Storage Usage
```javascript
import { getStorageInfo } from './services/storage';

const info = await getStorageInfo();
console.log(`Using ${info.estimatedSizeMB}MB of ${info.limitMB}`);
```

### Clear Old Cache
```javascript
import { clearOldCache } from './services/storage';

// Clear cache older than 7 days
await clearOldCache(7);
```

### Clear All Data
```javascript
import { clearAll, authStorage } from './services/storage';

// Clear all AsyncStorage
await clearAll();

// Clear auth data
await authStorage.clearAll();
```

## Best Practices

1. **Use SecureStore for sensitive data only**
   - Auth tokens
   - Passwords
   - API keys

2. **Use AsyncStorage for everything else**
   - User data
   - App state
   - Cached API responses

3. **Implement cache expiration**
   - Don't store data indefinitely
   - Use timestamps to invalidate old data
   - Clear old cache periodically

4. **Handle storage errors**
   - Check for quota exceeded errors
   - Provide fallback when storage fails
   - Clear old data when needed

5. **Don't store large files**
   - Use cloud storage (S3) for images/videos
   - Store only URLs/references locally

## Storage Keys Reference

All storage keys are defined in `src/services/storage.js` under `STORAGE_KEYS`:

- `AUTH_TOKEN` - JWT authentication token (SecureStore)
- `REFRESH_TOKEN` - Refresh token (SecureStore)
- `USER_PHONE` - User phone number (SecureStore)
- `USER_PROFILE` - User profile data (AsyncStorage)
- `USER_SETTINGS` - App settings (AsyncStorage)
- `MATCHES_CACHE` - Cached matches (AsyncStorage)
- `MESSAGES_CACHE_*` - Cached messages per match (AsyncStorage)
- `PROFILES_CACHE` - Cached profiles (AsyncStorage)
- `INSIGHTS_CACHE` - Cached insights (AsyncStorage)
- `FILTERS` - Profile filters (AsyncStorage)

## Troubleshooting

### "QuotaExceededError"
- Clear old cache data
- Remove unused stored items
- Check storage usage with `getStorageInfo()`

### Token Not Persisting
- Ensure SecureStore is available (not on web)
- Check for errors in console
- Verify token is being saved correctly

### Cache Not Working
- Check cache expiration timestamps
- Verify data format matches expected structure
- Clear and rebuild cache if needed

