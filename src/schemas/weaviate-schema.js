/**
 * Weaviate Schema Definitions
 * Defines the structure for collections in the Weaviate database
 */

const weaviate = require('weaviate-client');

/**
 * QADocument Collection Schema
 * Stores questions and answers with file references
 */
const qaDocumentSchema = {
  name: 'QADocument',
  description: 'Questions and answers with file references',
  vectorizers: weaviate.configure.vectorizer.none(),
  multiTenancy: weaviate.configure.multiTenancy({
    enabled: true,
  }),
  properties: [
    {
      name: 'fileId',
      dataType: weaviate.configure.dataType.TEXT,
      description: 'The identifier for each file',
      skipVectorization: true,
      indexFilterable: false,
      indexSearchable: false,
    },
    {
      name: 'question',
      dataType: weaviate.configure.dataType.TEXT,
      description: 'The question being asked',
    },
    {
      name: 'answer',
      dataType: weaviate.configure.dataType.TEXT,
      description: 'The answer to the question',
    },
  ],
};

/**
 * Sample data for initial database seeding
 */
const sampleData = [
  {
    fileId: 'file001',
    question: 'What is Weaviate?',
    answer: 'Weaviate is an open-source vector database that allows you to store data objects and vector embeddings...',
  },
  {
    fileId: 'file002',
    question: 'How does multi-tenancy work in Weaviate?',
    answer: 'Multi-tenancy in Weaviate allows you to store data for multiple tenants in the same class...',
  },
  {
    fileId: 'file003',
    question: 'What is RAG?',
    answer: 'RAG (Retrieval-Augmented Generation) is a technique that combines retrieval-based and generation-based approaches...',
  },
];

module.exports = {
  qaDocumentSchema,
  sampleData,
};
