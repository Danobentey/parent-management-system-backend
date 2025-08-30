const logger = require('../utils/logger');

/**
 * Token Blacklist Service
 * Manages blacklisted JWT tokens for logout functionality
 */
class TokenBlacklistService {
  constructor() {
    // Use a Set for in-memory token storage as fallback
    this.blacklistedTokens = new Set();
    this.redisClient = null;
    this.redisErrorLogged = false;
    
    // Initialize Redis client if available
    this.initializeRedis();
  }
  
  /**
   * Initialize Redis client for token blacklisting
   * Falls back to in-memory storage if Redis is not available
   */
  async initializeRedis() {
    try {
      // Try to initialize Redis client if redis is available
      const redis = require('redis');
      this.redisClient = redis.createClient({
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        db: process.env.REDIS_DB || 0,
        retry_strategy: () => {
          // Don't retry connections - just fall back to in-memory
          return false;
        }
      });
      
      this.redisClient.on('error', (err) => {
        if (!this.redisErrorLogged) {
          logger.warn('Redis not available, falling back to in-memory token blacklisting');
          this.redisErrorLogged = true;
        }
        this.redisClient = null; // Fall back to in-memory storage
      });
      
      await this.redisClient.connect();
      logger.info('Redis client connected for token blacklisting');
    } catch (error) {
      logger.warn('Redis not available, using in-memory token blacklisting');
      this.redisClient = null;
      this.redisErrorLogged = true;
    }
  }
  
  /**
   * Add a token to the blacklist
   * @param {string} token - JWT token to blacklist
   * @param {number} expirationTime - Token expiration time in seconds
   */
  async blacklistToken(token, expirationTime) {
    try {
      if (this.redisClient) {
        // Use Redis for persistent storage
        const ttl = Math.max(0, expirationTime - Math.floor(Date.now() / 1000));
        if (ttl > 0) {
          await this.redisClient.setEx(`blacklist:${token}`, ttl, 'true');
        }
      } else {
        // Use in-memory storage as fallback
        this.blacklistedTokens.add(token);
        
        // Set timeout to remove token when it expires
        const ttl = Math.max(0, expirationTime - Math.floor(Date.now() / 1000));
        if (ttl > 0) {
          setTimeout(() => {
            this.blacklistedTokens.delete(token);
          }, ttl * 1000);
        }
      }
      
      logger.info('Token blacklisted successfully');
    } catch (error) {
      logger.error('Error blacklisting token:', error);
      // Fallback to in-memory if Redis fails
      this.blacklistedTokens.add(token);
    }
  }
  
  /**
   * Check if a token is blacklisted
   * @param {string} token - JWT token to check
   * @returns {boolean} True if token is blacklisted
   */
  async isTokenBlacklisted(token) {
    try {
      if (this.redisClient) {
        // Check Redis first
        const result = await this.redisClient.get(`blacklist:${token}`);
        return result === 'true';
      } else {
        // Check in-memory storage
        return this.blacklistedTokens.has(token);
      }
    } catch (error) {
      logger.error('Error checking token blacklist:', error);
      // Fallback to in-memory check
      return this.blacklistedTokens.has(token);
    }
  }
  
  /**
   * Clean up expired tokens from in-memory storage
   * This is automatically handled by Redis TTL, but needed for in-memory fallback
   */
  cleanup() {
    if (!this.redisClient) {
      // For in-memory storage, we rely on setTimeout in blacklistToken method
      // This method is here for consistency but doesn't need to do anything
      logger.info('Token cleanup completed for in-memory storage');
    }
  }
  
  /**
   * Get the count of blacklisted tokens (for monitoring purposes)
   * @returns {number} Number of blacklisted tokens
   */
  async getBlacklistedTokenCount() {
    try {
      if (this.redisClient) {
        const keys = await this.redisClient.keys('blacklist:*');
        return keys.length;
      } else {
        return this.blacklistedTokens.size;
      }
    } catch (error) {
      logger.error('Error getting blacklisted token count:', error);
      return this.blacklistedTokens.size;
    }
  }
}

module.exports = new TokenBlacklistService();