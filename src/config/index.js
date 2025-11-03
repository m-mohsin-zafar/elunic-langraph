/**
 * Centralized Configuration
 * Single source of truth for all application configuration
 */

require('dotenv').config();

/**
 * Validate required environment variables
 */
function validateConfig() {
  const required = ['GOOGLE_API_KEY'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

/**
 * Application Configuration
 */
const config = {
  /**
   * Weaviate Database Configuration
   */
  weaviate: {
    host: process.env.WEAVIATE_HOST || 'localhost',
    port: parseInt(process.env.WEAVIATE_PORT, 10) || 5900,
    grpcPort: parseInt(process.env.WEAVIATE_GRPC_PORT, 10) || 50051,
    scheme: process.env.WEAVIATE_SCHEME || 'http',
    tenant: process.env.WEAVIATE_TENANT || 'tenant1',
    
    // Connection options
    timeout: 30000, // 30 seconds
    retries: 3,
  },

  /**
   * Google Gemini AI Configuration
   */
  gemini: {
    apiKey: process.env.GOOGLE_API_KEY,
    model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
    temperature: parseFloat(process.env.GEMINI_TEMPERATURE) || 0.7,
    maxOutputTokens: parseInt(process.env.GEMINI_MAX_TOKENS, 10) || 2048,
  },

  /**
   * Application Configuration
   */
  app: {
    env: process.env.NODE_ENV || 'development',
    logLevel: process.env.LOG_LEVEL || 'info',
    port: parseInt(process.env.PORT, 10) || 3000,
  },

  /**
   * Agent Configuration
   */
  agent: {
    maxIterations: parseInt(process.env.AGENT_MAX_ITERATIONS, 10) || 10,
    timeout: parseInt(process.env.AGENT_TIMEOUT, 10) || 60000, // 60 seconds
  },

  /**
   * RAG Configuration
   */
  rag: {
    maxResults: parseInt(process.env.RAG_MAX_RESULTS, 10) || 5,
    similarityThreshold: parseFloat(process.env.RAG_SIMILARITY_THRESHOLD) || 0.7,
  },
};

/**
 * Get configuration value by path
 * @param {string} path - Dot-separated path (e.g., 'weaviate.host')
 * @returns {any} Configuration value
 */
function get(path) {
  return path.split('.').reduce((obj, key) => obj?.[key], config);
}

/**
 * Check if running in development mode
 * @returns {boolean}
 */
function isDevelopment() {
  return config.app.env === 'development';
}

/**
 * Check if running in production mode
 * @returns {boolean}
 */
function isProduction() {
  return config.app.env === 'production';
}

module.exports = {
  config,
  get,
  isDevelopment,
  isProduction,
  validateConfig,
};
