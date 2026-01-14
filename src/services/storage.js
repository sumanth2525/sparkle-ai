// Local Storage Service
// Uses AsyncStorage for general data and SecureStore for sensitive data

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

// ============================================
// STORAGE LIMITS & CAPABILITIES
// ============================================
// AsyncStorage:
//   - iOS: ~10MB limit (can vary by device)
//   - Android: ~6MB limit (can vary by device)
//   - Web: ~5-10MB (varies by browser)
//   - Best for: User preferences, cached data, app state
//
// SecureStore:
//   - iOS: ~2KB per item (Keychain)
//   - Android: ~2KB per item (EncryptedSharedPreferences)
//   - Web: Not available
//   - Best for: Auth tokens, passwords, sensitive data
//
// Recommended Usage:
//   - SecureStore: Auth tokens, refresh tokens (small, sensitive)
//   - AsyncStorage: User profile, matches cache, messages cache, settings (larger, non-sensitive)
// ============================================

// Storage Keys
const STORAGE_KEYS = {
  // SecureStore Keys (Sensitive)
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_PHONE: 'user_phone',
  
  // AsyncStorage Keys (Non-sensitive)
  USER_PROFILE: 'user_profile',
  USER_SETTINGS: 'user_settings',
  MATCHES_CACHE: 'matches_cache',
  MESSAGES_CACHE: 'messages_cache',
  PROFILES_CACHE: 'profiles_cache',
  INSIGHTS_CACHE: 'insights_cache',
  FILTERS: 'profile_filters',
  LAST_SYNC: 'last_sync',
  APP_STATE: 'app_state',
};

// ============================================
// SECURE STORAGE (For sensitive data)
// ============================================

/**
 * Store sensitive data securely (tokens, passwords)
 * @param {string} key - Storage key
 * @param {string} value - Value to store
 */
export const setSecureItem = async (key, value) => {
  try {
    if (value === null || value === undefined) {
      await SecureStore.deleteItemAsync(key);
      return;
    }
    await SecureStore.setItemAsync(key, value);
    return true;
  } catch (error) {
    console.error(`Error storing secure item ${key}:`, error);
    throw error;
  }
};

/**
 * Get sensitive data from secure storage
 * @param {string} key - Storage key
 * @returns {Promise<string|null>} Stored value or null
 */
export const getSecureItem = async (key) => {
  try {
    const value = await SecureStore.getItemAsync(key);
    return value;
  } catch (error) {
    console.error(`Error getting secure item ${key}:`, error);
    return null;
  }
};

/**
 * Remove sensitive data from secure storage
 * @param {string} key - Storage key
 */
export const removeSecureItem = async (key) => {
  try {
    await SecureStore.deleteItemAsync(key);
    return true;
  } catch (error) {
    console.error(`Error removing secure item ${key}:`, error);
    throw error;
  }
};

// ============================================
// ASYNC STORAGE (For general data)
// ============================================

/**
 * Store data in AsyncStorage
 * @param {string} key - Storage key
 * @param {any} value - Value to store (will be JSON stringified)
 */
export const setItem = async (key, value) => {
  try {
    if (value === null || value === undefined) {
      await AsyncStorage.removeItem(key);
      return;
    }
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
    await AsyncStorage.setItem(key, stringValue);
    return true;
  } catch (error) {
    console.error(`Error storing item ${key}:`, error);
    // Handle quota exceeded error
    if (error.message?.includes('quota') || error.message?.includes('QuotaExceededError')) {
      console.warn('Storage quota exceeded. Consider clearing old data.');
      throw new Error('Storage quota exceeded. Please clear some data.');
    }
    throw error;
  }
};

/**
 * Get data from AsyncStorage
 * @param {string} key - Storage key
 * @param {boolean} parseJson - Whether to parse JSON (default: true)
 * @returns {Promise<any|null>} Stored value or null
 */
export const getItem = async (key, parseJson = true) => {
  try {
    const value = await AsyncStorage.getItem(key);
    if (value === null) return null;
    return parseJson ? JSON.parse(value) : value;
  } catch (error) {
    console.error(`Error getting item ${key}:`, error);
    return null;
  }
};

/**
 * Remove data from AsyncStorage
 * @param {string} key - Storage key
 */
export const removeItem = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing item ${key}:`, error);
    throw error;
  }
};

/**
 * Get multiple items at once
 * @param {string[]} keys - Array of keys
 * @returns {Promise<Object>} Object with key-value pairs
 */
export const getMultipleItems = async (keys) => {
  try {
    const values = await AsyncStorage.multiGet(keys);
    const result = {};
    values.forEach(([key, value]) => {
      if (value !== null) {
        try {
          result[key] = JSON.parse(value);
        } catch {
          result[key] = value;
        }
      }
    });
    return result;
  } catch (error) {
    console.error('Error getting multiple items:', error);
    return {};
  }
};

/**
 * Store multiple items at once
 * @param {Object} items - Object with key-value pairs
 */
export const setMultipleItems = async (items) => {
  try {
    const entries = Object.entries(items).map(([key, value]) => [
      key,
      typeof value === 'string' ? value : JSON.stringify(value),
    ]);
    await AsyncStorage.multiSet(entries);
    return true;
  } catch (error) {
    console.error('Error storing multiple items:', error);
    throw error;
  }
};

/**
 * Clear all AsyncStorage data
 */
export const clearAll = async () => {
  try {
    await AsyncStorage.clear();
    return true;
  } catch (error) {
    console.error('Error clearing storage:', error);
    throw error;
  }
};

/**
 * Get all keys from AsyncStorage
 * @returns {Promise<string[]>} Array of keys
 */
export const getAllKeys = async () => {
  try {
    return await AsyncStorage.getAllKeys();
  } catch (error) {
    console.error('Error getting all keys:', error);
    return [];
  }
};

// ============================================
// AUTH STORAGE HELPERS
// ============================================

export const authStorage = {
  setToken: async (token) => {
    return await setSecureItem(STORAGE_KEYS.AUTH_TOKEN, token);
  },
  
  getToken: async () => {
    return await getSecureItem(STORAGE_KEYS.AUTH_TOKEN);
  },
  
  removeToken: async () => {
    return await removeSecureItem(STORAGE_KEYS.AUTH_TOKEN);
  },
  
  setRefreshToken: async (token) => {
    return await setSecureItem(STORAGE_KEYS.REFRESH_TOKEN, token);
  },
  
  getRefreshToken: async () => {
    return await getSecureItem(STORAGE_KEYS.REFRESH_TOKEN);
  },
  
  removeRefreshToken: async () => {
    return await removeSecureItem(STORAGE_KEYS.REFRESH_TOKEN);
  },
  
  setUserPhone: async (phone) => {
    return await setSecureItem(STORAGE_KEYS.USER_PHONE, phone);
  },
  
  getUserPhone: async () => {
    return await getSecureItem(STORAGE_KEYS.USER_PHONE);
  },
  
  clearAll: async () => {
    await removeSecureItem(STORAGE_KEYS.AUTH_TOKEN);
    await removeSecureItem(STORAGE_KEYS.REFRESH_TOKEN);
    await removeSecureItem(STORAGE_KEYS.USER_PHONE);
  },
};

// ============================================
// USER DATA STORAGE HELPERS
// ============================================

export const userStorage = {
  setProfile: async (profile) => {
    return await setItem(STORAGE_KEYS.USER_PROFILE, profile);
  },
  
  getProfile: async () => {
    return await getItem(STORAGE_KEYS.USER_PROFILE);
  },
  
  setSettings: async (settings) => {
    return await setItem(STORAGE_KEYS.USER_SETTINGS, settings);
  },
  
  getSettings: async () => {
    return await getItem(STORAGE_KEYS.USER_SETTINGS);
  },
};

// ============================================
// CACHE STORAGE HELPERS
// ============================================

export const cacheStorage = {
  // Matches Cache
  setMatches: async (matches) => {
    return await setItem(STORAGE_KEYS.MATCHES_CACHE, {
      data: matches,
      timestamp: Date.now(),
    });
  },
  
  getMatches: async () => {
    const cached = await getItem(STORAGE_KEYS.MATCHES_CACHE);
    if (!cached) return null;
    
    // Check if cache is older than 5 minutes
    const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
    if (Date.now() - cached.timestamp > CACHE_DURATION) {
      return null; // Cache expired
    }
    return cached.data;
  },
  
  // Messages Cache
  setMessages: async (matchId, messages) => {
    const key = `${STORAGE_KEYS.MESSAGES_CACHE}_${matchId}`;
    return await setItem(key, {
      data: messages,
      timestamp: Date.now(),
    });
  },
  
  getMessages: async (matchId) => {
    const key = `${STORAGE_KEYS.MESSAGES_CACHE}_${matchId}`;
    const cached = await getItem(key);
    if (!cached) return null;
    
    // Messages cache valid for 1 hour
    const CACHE_DURATION = 60 * 60 * 1000; // 1 hour
    if (Date.now() - cached.timestamp > CACHE_DURATION) {
      return null;
    }
    return cached.data;
  },
  
  // Profiles Cache
  setProfiles: async (profiles) => {
    return await setItem(STORAGE_KEYS.PROFILES_CACHE, {
      data: profiles,
      timestamp: Date.now(),
    });
  },
  
  getProfiles: async () => {
    const cached = await getItem(STORAGE_KEYS.PROFILES_CACHE);
    if (!cached) return null;
    
    // Profiles cache valid for 10 minutes
    const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes
    if (Date.now() - cached.timestamp > CACHE_DURATION) {
      return null;
    }
    return cached.data;
  },
  
  // Insights Cache
  setInsights: async (insights) => {
    return await setItem(STORAGE_KEYS.INSIGHTS_CACHE, {
      data: insights,
      timestamp: Date.now(),
    });
  },
  
  getInsights: async () => {
    const cached = await getItem(STORAGE_KEYS.INSIGHTS_CACHE);
    if (!cached) return null;
    
    // Insights cache valid for 30 minutes
    const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes
    if (Date.now() - cached.timestamp > CACHE_DURATION) {
      return null;
    }
    return cached.data;
  },
  
  clearInsights: async () => {
    return await removeItem(STORAGE_KEYS.INSIGHTS_CACHE);
  },
  
  // Clear all caches
  clearAll: async () => {
    const keys = await getAllKeys();
    const cacheKeys = keys.filter(key => 
      key.startsWith(STORAGE_KEYS.MATCHES_CACHE) ||
      key.startsWith(STORAGE_KEYS.MESSAGES_CACHE) ||
      key.startsWith(STORAGE_KEYS.PROFILES_CACHE) ||
      key.startsWith(STORAGE_KEYS.INSIGHTS_CACHE)
    );
    await AsyncStorage.multiRemove(cacheKeys);
  },
};

// ============================================
// FILTERS STORAGE
// ============================================

export const filtersStorage = {
  setFilters: async (filters) => {
    return await setItem(STORAGE_KEYS.FILTERS, filters);
  },
  
  getFilters: async () => {
    return await getItem(STORAGE_KEYS.FILTERS) || {};
  },
};

// ============================================
// STORAGE UTILITIES
// ============================================

/**
 * Get storage size estimate (approximate)
 * @returns {Promise<Object>} Storage size info
 */
export const getStorageInfo = async () => {
  try {
    const keys = await getAllKeys();
    let totalSize = 0;
    
    for (const key of keys) {
      const value = await AsyncStorage.getItem(key);
      if (value) {
        totalSize += key.length + value.length;
      }
    }
    
    return {
      keysCount: keys.length,
      estimatedSize: totalSize,
      estimatedSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
      limitMB: Platform.OS === 'ios' ? '~10MB' : '~6MB',
    };
  } catch (error) {
    console.error('Error getting storage info:', error);
    return null;
  }
};

/**
 * Clear old cache data (older than specified days)
 * @param {number} daysOld - Days old to clear
 */
export const clearOldCache = async (daysOld = 7) => {
  try {
    const keys = await getAllKeys();
    const cacheKeys = keys.filter(key => 
      key.includes('_cache') || key.includes('CACHE')
    );
    
    const now = Date.now();
    const maxAge = daysOld * 24 * 60 * 60 * 1000;
    
    for (const key of cacheKeys) {
      const cached = await getItem(key);
      if (cached && cached.timestamp && (now - cached.timestamp > maxAge)) {
        await removeItem(key);
      }
    }
  } catch (error) {
    console.error('Error clearing old cache:', error);
  }
};

// Export storage keys for reference
export { STORAGE_KEYS };

