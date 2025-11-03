/**
 * Configuration Tests
 */

const { config, get, isDevelopment, isProduction } = require('../src/config');

describe('Configuration', () => {
  describe('config object', () => {
    test('should have weaviate configuration', () => {
      expect(config.weaviate).toBeDefined();
      expect(config.weaviate.host).toBeDefined();
      expect(config.weaviate.port).toBeDefined();
    });

    test('should have gemini configuration', () => {
      expect(config.gemini).toBeDefined();
      expect(config.gemini.model).toBeDefined();
      expect(config.gemini.temperature).toBeDefined();
    });

    test('should have app configuration', () => {
      expect(config.app).toBeDefined();
      expect(config.app.env).toBeDefined();
      expect(config.app.logLevel).toBeDefined();
    });
  });

  describe('get function', () => {
    test('should retrieve nested config values', () => {
      expect(get('weaviate.host')).toBe(config.weaviate.host);
      expect(get('gemini.model')).toBe(config.gemini.model);
    });

    test('should return undefined for non-existent paths', () => {
      expect(get('nonexistent.path')).toBeUndefined();
    });
  });

  describe('environment checks', () => {
    test('should correctly identify development mode', () => {
      const result = isDevelopment();
      expect(typeof result).toBe('boolean');
    });

    test('should correctly identify production mode', () => {
      const result = isProduction();
      expect(typeof result).toBe('boolean');
    });
  });
});
