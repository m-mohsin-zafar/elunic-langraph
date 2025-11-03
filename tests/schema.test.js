/**
 * Schema Tests
 */

const { qaDocumentSchema, sampleData } = require('../src/schemas/weaviate-schema');

describe('Weaviate Schema', () => {
  describe('qaDocumentSchema', () => {
    test('should have correct name', () => {
      expect(qaDocumentSchema.name).toBe('QADocument');
    });

    test('should have description', () => {
      expect(qaDocumentSchema.description).toBeDefined();
      expect(typeof qaDocumentSchema.description).toBe('string');
    });

    test('should have multi-tenancy enabled', () => {
      expect(qaDocumentSchema.multiTenancy).toBeDefined();
    });

    test('should have required properties', () => {
      expect(qaDocumentSchema.properties).toBeDefined();
      expect(Array.isArray(qaDocumentSchema.properties)).toBe(true);
      expect(qaDocumentSchema.properties.length).toBeGreaterThan(0);
    });

    test('should have fileId property', () => {
      const fileIdProp = qaDocumentSchema.properties.find(p => p.name === 'fileId');
      expect(fileIdProp).toBeDefined();
      expect(fileIdProp.skipVectorization).toBe(true);
      expect(fileIdProp.indexSearchable).toBe(false);
    });

    test('should have question property', () => {
      const questionProp = qaDocumentSchema.properties.find(p => p.name === 'question');
      expect(questionProp).toBeDefined();
    });

    test('should have answer property', () => {
      const answerProp = qaDocumentSchema.properties.find(p => p.name === 'answer');
      expect(answerProp).toBeDefined();
    });
  });

  describe('sampleData', () => {
    test('should be an array', () => {
      expect(Array.isArray(sampleData)).toBe(true);
    });

    test('should have at least 3 entries', () => {
      expect(sampleData.length).toBeGreaterThanOrEqual(3);
    });

    test('each entry should have required fields', () => {
      sampleData.forEach(entry => {
        expect(entry.fileId).toBeDefined();
        expect(entry.question).toBeDefined();
        expect(entry.answer).toBeDefined();
        expect(typeof entry.fileId).toBe('string');
        expect(typeof entry.question).toBe('string');
        expect(typeof entry.answer).toBe('string');
      });
    });

    test('fileIds should be unique', () => {
      const fileIds = sampleData.map(entry => entry.fileId);
      const uniqueFileIds = new Set(fileIds);
      expect(uniqueFileIds.size).toBe(fileIds.length);
    });
  });
});
