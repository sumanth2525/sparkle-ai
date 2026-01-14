// API service layer - Connected to Node.js + Express backend
// Backend: PostgreSQL + Redis + S3

import { authStorage } from './storage';

const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api' // Development - Update with your IP for mobile testing
  : 'https://your-production-api.com/api'; // Production URL

// Helper function to get auth token from storage
const getAuthToken = async () => {
  try {
    const token = await authStorage.getToken();
    return token || null;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

// Helper function for API calls with authentication
const apiCall = async (endpoint, options = {}) => {
  const token = await getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `API Error: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API Call Error:', error);
    throw error;
  }
};

// Chat API - Connected to backend
export const chatAPI = {
  sendMessage: async (message, conversationId = null) => {
    const response = await apiCall('/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ message, conversationId }),
    });
    return response.data;
  },

  getConversations: async () => {
    const response = await apiCall('/chat/conversations');
    return response.data || [];
  },

  getConversationMessages: async (conversationId) => {
    const response = await apiCall(`/chat/conversations/${conversationId}/messages`);
    return response.data || [];
  },
};

// Notes API - Connected to backend
export const notesAPI = {
  getNotes: async () => {
    const response = await apiCall('/notes');
    return response.data || [];
  },

  getNote: async (id) => {
    const response = await apiCall(`/notes/${id}`);
    return response.data;
  },

  createNote: async (note) => {
    const response = await apiCall('/notes', {
      method: 'POST',
      body: JSON.stringify(note),
    });
    return response.data;
  },

  updateNote: async (id, note) => {
    const response = await apiCall(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(note),
    });
    return response.data;
  },

  deleteNote: async (id) => {
    const response = await apiCall(`/notes/${id}`, {
      method: 'DELETE',
    });
    return response;
  },
};

export const createAPI = {
  generateContent: async (type, input) => {
    // TODO: Replace with actual API call
    // return fetch(`${API_BASE_URL}/create`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ type, input }),
    // }).then(res => res.json());
    return {
      result: 'Generated content will appear here after backend integration.',
      type,
    };
  },
};

// Auth API - Connected to backend
export const authAPI = {
  sendOTP: async (phoneNumber) => {
    const response = await apiCall('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber }),
    });
    return response;
  },

  verifyOTP: async (phoneNumber, otp) => {
    const response = await apiCall('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, otp }),
    });
    
    // Store token securely
    if (response.token) {
      await authStorage.setToken(response.token);
      await authStorage.setUserPhone(phoneNumber);
    }
    
    // Store refresh token if provided
    if (response.refreshToken) {
      await authStorage.setRefreshToken(response.refreshToken);
    }
    
    return response;
  },

  logout: async () => {
    try {
      const response = await apiCall('/auth/logout', {
        method: 'POST',
      });
      
      // Clear all auth data
      await authStorage.clearAll();
      
      return response;
    } catch (error) {
      // Even if API call fails, clear local storage
      await authStorage.clearAll();
      throw error;
    }
  },
};

// User API
export const userAPI = {
  getProfile: async () => {
    const response = await apiCall('/users/me');
    return response.data;
  },
};

// Insights API
export const insightsAPI = {
  getInsights: async (period = 'week') => {
    const response = await apiCall(`/insights?period=${period}`);
    return response.data;
  },
  getWeeklyActivity: async () => {
    const response = await apiCall('/insights/weekly-activity');
    return response.data;
  },
  getSwipeStats: async () => {
    const response = await apiCall('/insights/swipe-stats');
    return response.data;
  },
  getRejections: async () => {
    const response = await apiCall('/insights/rejections');
    return response.data;
  },
  getProfileViews: async () => {
    const response = await apiCall('/insights/profile-views');
    return response.data;
  },
};

