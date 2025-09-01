import axios from 'axios';
import logger from '../utils/logger';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    logger.info('API Request', {
      method: config.method?.toUpperCase(),
      url: config.url,
      data: config.data,
    });
    return config;
  },
  (error) => {
    logger.error('API Request Error', error);
    return Promise.reject(error);
  }
);

// Response interceptor for logging
api.interceptors.response.use(
  (response) => {
    logger.info('API Response', {
      status: response.status,
      url: response.config.url,
      data: response.data,
    });
    return response;
  },
  (error) => {
    logger.error('API Response Error', {
      status: error.response?.status,
      url: error.config?.url,
      message: error.message,
      data: error.response?.data,
    });
    return Promise.reject(error);
  }
);

// URL Shortener API
export const urlShortenerAPI = {
  // Create a shortened URL
  createShortUrl: async (urlData) => {
    try {
      const response = await api.post('/api/shorten', {
        original_url: urlData.originalUrl,
        custom_shortcode: urlData.shortcode || null,
        validity_minutes: urlData.validityPeriod || 30, // Default to 30 minutes
      });
      
      logger.info('Short URL created successfully', response.data);
      return response.data;
    } catch (error) {
      logger.error('Failed to create short URL', error);
      throw error;
    }
  },

  // Create multiple shortened URLs
  createMultipleShortUrls: async (urlsData) => {
    try {
      const promises = urlsData.map(urlData => 
        this.createShortUrl(urlData)
      );
      
      const results = await Promise.allSettled(promises);
      
      const successful = results
        .filter(result => result.status === 'fulfilled')
        .map(result => result.value);
      
      const failed = results
        .filter(result => result.status === 'rejected')
        .map((result, index) => ({
          index,
          error: result.reason,
          originalData: urlsData[index]
        }));

      logger.info('Multiple short URLs creation completed', {
        successful: successful.length,
        failed: failed.length
      });

      return { successful, failed };
    } catch (error) {
      logger.error('Failed to create multiple short URLs', error);
      throw error;
    }
  },

  // Get all shortened URLs
  getAllShortUrls: async () => {
    try {
      const response = await api.get('/api/urls');
      logger.info('Retrieved all short URLs', { count: response.data.length });
      return response.data;
    } catch (error) {
      logger.error('Failed to get short URLs', error);
      throw error;
    }
  },

  // Get statistics for a specific short URL
  getUrlStats: async (shortcode) => {
    try {
      const response = await api.get(`/api/stats/${shortcode}`);
      logger.info('Retrieved URL statistics', { shortcode, data: response.data });
      return response.data;
    } catch (error) {
      logger.error('Failed to get URL statistics', error);
      throw error;
    }
  },

  // Get click analytics for a specific short URL
  getClickAnalytics: async (shortcode) => {
    try {
      const response = await api.get(`/api/analytics/${shortcode}`);
      logger.info('Retrieved click analytics', { shortcode, data: response.data });
      return response.data;
    } catch (error) {
      logger.error('Failed to get click analytics', error);
      throw error;
    }
  },

  // Redirect to original URL (this would typically be handled by the backend)
  redirectToOriginal: async (shortcode) => {
    try {
      const response = await api.get(`/${shortcode}`, {
        maxRedirects: 0, // Don't follow redirects
        validateStatus: (status) => status >= 200 && status < 400,
      });
      
      logger.info('Redirect request successful', { shortcode, status: response.status });
      return response.data;
    } catch (error) {
      logger.error('Redirect request failed', error);
      throw error;
    }
  },

  // Check if a shortcode is available
  checkShortcodeAvailability: async (shortcode) => {
    try {
      const response = await api.get(`/api/check-shortcode/${shortcode}`);
      logger.info('Shortcode availability checked', { shortcode, available: response.data.available });
      return response.data.available;
    } catch (error) {
      logger.error('Failed to check shortcode availability', error);
      throw error;
    }
  },
};

// Mock data for development/testing when backend is not available
// In-memory storage for mock URLs
const mockUrlStorage = new Map();

export const mockAPI = {
  createShortUrl: async (urlData) => {
    logger.info('Using mock API for short URL creation', urlData);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const shortcode = urlData.shortcode || generateRandomShortcode();
    const expiryDate = new Date();
    expiryDate.setMinutes(expiryDate.getMinutes() + (urlData.validityPeriod || 30));
    
    const urlInfo = {
      shortcode,
      short_url: `http://localhost:3000/${shortcode}`,
      original_url: urlData.originalUrl,
      created_at: new Date().toISOString(),
      expires_at: expiryDate.toISOString(),
      clicks: 0,
      is_active: true,
    };
    
    // Store the URL data in memory
    mockUrlStorage.set(shortcode, urlInfo);
    
    return urlInfo;
  },

  getAllShortUrls: async () => {
    logger.info('Using mock API for getting all URLs');
    
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Return stored URLs plus some sample data
    const storedUrls = Array.from(mockUrlStorage.values());
    
    // Add some sample URLs if storage is empty
    if (storedUrls.length === 0) {
      return [
        {
          shortcode: 'abc123',
          short_url: 'http://localhost:3000/abc123',
          original_url: 'https://example.com',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          expires_at: new Date(Date.now() + 1800000).toISOString(),
          clicks: 5,
          is_active: true,
        },
        {
          shortcode: 'xyz789',
          short_url: 'http://localhost:3000/xyz789',
          original_url: 'https://google.com',
          created_at: new Date(Date.now() - 7200000).toISOString(),
          expires_at: new Date(Date.now() + 3600000).toISOString(),
          clicks: 12,
          is_active: true,
        },
      ];
    }
    
    return storedUrls;
  },

  getUrlStats: async (shortcode) => {
    logger.info('Using mock API for URL statistics', { shortcode });
    
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Check if we have stored data for this shortcode
    const storedData = mockUrlStorage.get(shortcode);
    
    logger.info('Stored data for shortcode', { shortcode, storedData });
    
    if (storedData) {
      // Check if the URL is expired
      const isExpired = new Date(storedData.expires_at) < new Date();
      
      logger.info('URL expiration check', { 
        shortcode, 
        expiresAt: storedData.expires_at, 
        currentTime: new Date().toISOString(),
        isExpired 
      });
      
      // Update the stored data with current expiration status and increment clicks
      const updatedData = {
        ...storedData,
        is_active: !isExpired,
        clicks: storedData.clicks + 1,
      };
      
      // Update storage
      mockUrlStorage.set(shortcode, updatedData);
      
      return updatedData;
    }
    
    // Fallback to sample data if not found in storage
    return {
      shortcode,
      original_url: 'https://example.com',
      created_at: new Date(Date.now() - 3600000).toISOString(),
      expires_at: new Date(Date.now() + 1800000).toISOString(),
      clicks: Math.floor(Math.random() * 50) + 1,
      is_active: true,
    };
  },

  getClickAnalytics: async (shortcode) => {
    logger.info('Using mock API for click analytics', { shortcode });
    
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const clicks = [];
    const now = new Date();
    
    for (let i = 0; i < 10; i++) {
      clicks.push({
        timestamp: new Date(now.getTime() - i * 60000).toISOString(),
        source: ['direct', 'social', 'email', 'referral'][Math.floor(Math.random() * 4)],
        location: ['New York, US', 'London, UK', 'Tokyo, JP', 'Sydney, AU'][Math.floor(Math.random() * 4)],
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      });
    }
    
    return { clicks };
  },
};

// Helper function to generate random shortcodes
const generateRandomShortcode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

export default api;
