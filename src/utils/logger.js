/**
 * Logging Utility
 * Provides consistent logging across the application
 */

const { config } = require('../config');

/**
 * Log Levels
 */
const LogLevel = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
};

/**
 * ANSI Color Codes
 */
const Colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  green: '\x1b[32m',
  gray: '\x1b[90m',
  cyan: '\x1b[36m',
};

/**
 * Logger Class
 */
class Logger {
  constructor(context = 'App', level = 'info') {
    this.context = context;
    this.level = LogLevel[level.toUpperCase()] ?? LogLevel.INFO;
  }

  /**
   * Format timestamp
   * @returns {string} Formatted timestamp
   */
  getTimestamp() {
    return new Date().toISOString();
  }

  /**
   * Format log message
   * @param {string} level - Log level
   * @param {string} message - Log message
   * @param {string} color - ANSI color code
   * @returns {string} Formatted message
   */
  format(level, message, color) {
    const timestamp = this.getTimestamp();
    const contextStr = this.context ? `[${this.context}]` : '';
    return `${Colors.gray}${timestamp}${Colors.reset} ${color}${level}${Colors.reset} ${Colors.cyan}${contextStr}${Colors.reset} ${message}`;
  }

  /**
   * Format metadata
   * @param {object} meta - Metadata object
   * @returns {string} Formatted metadata
   */
  formatMeta(meta) {
    if (!meta || Object.keys(meta).length === 0) return '';
    try {
      return '\n' + JSON.stringify(meta, null, 2);
    } catch (error) {
      return '\n[Unable to stringify metadata]';
    }
  }

  /**
   * Log error message
   * @param {string} message - Error message
   * @param {object} meta - Additional metadata
   */
  error(message, meta = {}) {
    if (this.level >= LogLevel.ERROR) {
      console.error(this.format('ERROR', message, Colors.red) + this.formatMeta(meta));
    }
  }

  /**
   * Log warning message
   * @param {string} message - Warning message
   * @param {object} meta - Additional metadata
   */
  warn(message, meta = {}) {
    if (this.level >= LogLevel.WARN) {
      console.warn(this.format('WARN ', message, Colors.yellow) + this.formatMeta(meta));
    }
  }

  /**
   * Log info message
   * @param {string} message - Info message
   * @param {object} meta - Additional metadata
   */
  info(message, meta = {}) {
    if (this.level >= LogLevel.INFO) {
      console.log(this.format('INFO ', message, Colors.blue) + this.formatMeta(meta));
    }
  }

  /**
   * Log debug message
   * @param {string} message - Debug message
   * @param {object} meta - Additional metadata
   */
  debug(message, meta = {}) {
    if (this.level >= LogLevel.DEBUG) {
      console.log(this.format('DEBUG', message, Colors.gray) + this.formatMeta(meta));
    }
  }

  /**
   * Log success message
   * @param {string} message - Success message
   * @param {object} meta - Additional metadata
   */
  success(message, meta = {}) {
    if (this.level >= LogLevel.INFO) {
      console.log(this.format('SUCCESS', message, Colors.green) + this.formatMeta(meta));
    }
  }

  /**
   * Create child logger with different context
   * @param {string} context - New context name
   * @returns {Logger} New logger instance
   */
  child(context) {
    return new Logger(context, Object.keys(LogLevel).find(key => LogLevel[key] === this.level).toLowerCase());
  }
}

/**
 * Create logger instance
 * @param {string} context - Logger context
 * @returns {Logger} Logger instance
 */
function createLogger(context = 'App') {
  const level = config.app.logLevel || 'info';
  return new Logger(context, level);
}

/**
 * Default logger instance
 */
const logger = createLogger('App');

module.exports = {
  Logger,
  createLogger,
  logger,
};
