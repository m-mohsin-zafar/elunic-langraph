/**
 * Error Handling Tests
 */

const {
  AppError,
  WeaviateConnectionError,
  GeminiAPIError,
  ValidationError,
  ErrorHandler,
} = require('../src/utils/errors');

describe('Error Classes', () => {
  describe('AppError', () => {
    test('should create error with message and status code', () => {
      const error = new AppError('Test error', 400);
      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(400);
      expect(error.isOperational).toBe(true);
    });

    test('should have correct name', () => {
      const error = new AppError('Test error');
      expect(error.name).toBe('AppError');
    });
  });

  describe('WeaviateConnectionError', () => {
    test('should create with default message', () => {
      const error = new WeaviateConnectionError();
      expect(error.message).toBe('Failed to connect to Weaviate database');
      expect(error.statusCode).toBe(503);
    });

    test('should create with custom message', () => {
      const error = new WeaviateConnectionError('Custom message');
      expect(error.message).toBe('Custom message');
    });
  });

  describe('GeminiAPIError', () => {
    test('should create with default message', () => {
      const error = new GeminiAPIError();
      expect(error.message).toBe('Failed to call Google Gemini API');
      expect(error.statusCode).toBe(502);
    });
  });

  describe('ValidationError', () => {
    test('should store validation errors', () => {
      const errors = [{ field: 'email', message: 'Invalid email' }];
      const error = new ValidationError('Validation failed', errors);
      expect(error.errors).toEqual(errors);
      expect(error.statusCode).toBe(400);
    });
  });
});

describe('ErrorHandler', () => {
  describe('handle', () => {
    test('should format AppError correctly', () => {
      const error = new AppError('Test error', 400);
      const result = ErrorHandler.handle(error);
      
      expect(result.success).toBe(false);
      expect(result.error.name).toBe('AppError');
      expect(result.error.message).toBe('Test error');
      expect(result.error.statusCode).toBe(400);
    });

    test('should handle unknown errors', () => {
      const error = new Error('Unknown error');
      const result = ErrorHandler.handle(error);
      
      expect(result.success).toBe(false);
      expect(result.error.name).toBe('InternalError');
      expect(result.error.statusCode).toBe(500);
    });
  });

  describe('isOperational', () => {
    test('should return true for operational errors', () => {
      const error = new AppError('Test', 400, true);
      expect(ErrorHandler.isOperational(error)).toBe(true);
    });

    test('should return false for non-operational errors', () => {
      const error = new Error('Test');
      expect(ErrorHandler.isOperational(error)).toBe(false);
    });
  });
});
