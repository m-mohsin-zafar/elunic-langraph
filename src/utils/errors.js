/**
 * Custom Error Classes
 * Provides specific error types for better error handling
 */

/**
 * Base Application Error
 */
class AppError extends Error {
  constructor(message, statusCode = 500, isOperational = true) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Weaviate Database Errors
 */
class WeaviateError extends AppError {
  constructor(message, statusCode = 500) {
    super(message, statusCode);
  }
}

class WeaviateConnectionError extends WeaviateError {
  constructor(message = 'Failed to connect to Weaviate database') {
    super(message, 503);
  }
}

class WeaviateQueryError extends WeaviateError {
  constructor(message = 'Failed to execute Weaviate query') {
    super(message, 500);
  }
}

class WeaviateSchemaError extends WeaviateError {
  constructor(message = 'Failed to create or modify Weaviate schema') {
    super(message, 500);
  }
}

/**
 * Google Gemini API Errors
 */
class GeminiError extends AppError {
  constructor(message, statusCode = 500) {
    super(message, statusCode);
  }
}

class GeminiAPIError extends GeminiError {
  constructor(message = 'Failed to call Google Gemini API') {
    super(message, 502);
  }
}

class GeminiAuthError extends GeminiError {
  constructor(message = 'Invalid or missing Google Gemini API key') {
    super(message, 401);
  }
}

class GeminiRateLimitError extends GeminiError {
  constructor(message = 'Google Gemini API rate limit exceeded') {
    super(message, 429);
  }
}

/**
 * Agent Errors
 */
class AgentError extends AppError {
  constructor(message, statusCode = 500) {
    super(message, statusCode);
  }
}

class AgentTimeoutError extends AgentError {
  constructor(message = 'Agent execution timed out') {
    super(message, 408);
  }
}

class AgentToolError extends AgentError {
  constructor(message = 'Tool execution failed') {
    super(message, 500);
  }
}

/**
 * Validation Errors
 */
class ValidationError extends AppError {
  constructor(message = 'Validation failed', errors = []) {
    super(message, 400);
    this.errors = errors;
  }
}

/**
 * Configuration Errors
 */
class ConfigError extends AppError {
  constructor(message = 'Configuration error') {
    super(message, 500, false); // Not operational
  }
}

/**
 * Error Handler Utility
 */
class ErrorHandler {
  /**
   * Handle error and format response
   * @param {Error} error - Error object
   * @returns {object} Formatted error response
   */
  static handle(error) {
    if (error instanceof AppError) {
      return {
        success: false,
        error: {
          name: error.name,
          message: error.message,
          statusCode: error.statusCode,
          ...(error.errors && { details: error.errors }),
        },
      };
    }

    // Unknown error
    return {
      success: false,
      error: {
        name: 'InternalError',
        message: 'An unexpected error occurred',
        statusCode: 500,
      },
    };
  }

  /**
   * Check if error is operational
   * @param {Error} error - Error object
   * @returns {boolean}
   */
  static isOperational(error) {
    if (error instanceof AppError) {
      return error.isOperational;
    }
    return false;
  }

  /**
   * Log error appropriately
   * @param {Error} error - Error object
   * @param {object} logger - Logger instance
   */
  static log(error, logger) {
    if (this.isOperational(error)) {
      logger.warn(error.message, { error });
    } else {
      logger.error(error.message, { error, stack: error.stack });
    }
  }
}

module.exports = {
  AppError,
  WeaviateError,
  WeaviateConnectionError,
  WeaviateQueryError,
  WeaviateSchemaError,
  GeminiError,
  GeminiAPIError,
  GeminiAuthError,
  GeminiRateLimitError,
  AgentError,
  AgentTimeoutError,
  AgentToolError,
  ValidationError,
  ConfigError,
  ErrorHandler,
};
