/**
 * Logger Tests
 */

const { Logger, createLogger } = require('../src/utils/logger');

describe('Logger', () => {
  let consoleLogSpy;
  let consoleErrorSpy;
  let consoleWarnSpy;

  beforeEach(() => {
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  describe('Logger class', () => {
    test('should create logger with context', () => {
      const logger = new Logger('TestContext');
      expect(logger.context).toBe('TestContext');
    });

    test('should log info messages', () => {
      const logger = new Logger('Test', 'info');
      logger.info('Test message');
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    test('should log error messages', () => {
      const logger = new Logger('Test', 'error');
      logger.error('Error message');
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    test('should log warning messages', () => {
      const logger = new Logger('Test', 'warn');
      logger.warn('Warning message');
      expect(consoleWarnSpy).toHaveBeenCalled();
    });

    test('should respect log level', () => {
      const logger = new Logger('Test', 'error');
      logger.info('Info message');
      expect(consoleLogSpy).not.toHaveBeenCalled();
    });

    test('should log metadata', () => {
      const logger = new Logger('Test', 'info');
      logger.info('Test message', { key: 'value' });
      expect(consoleLogSpy).toHaveBeenCalled();
      const logOutput = consoleLogSpy.mock.calls[0][0];
      expect(logOutput).toContain('Test message');
    });
  });

  describe('createLogger', () => {
    test('should create logger with context', () => {
      const logger = createLogger('CustomContext');
      expect(logger.context).toBe('CustomContext');
    });
  });

  describe('child logger', () => {
    test('should create child logger with new context', () => {
      const parent = new Logger('Parent', 'info');
      const child = parent.child('Child');
      expect(child.context).toBe('Child');
      expect(child.level).toBe(parent.level);
    });
  });
});
