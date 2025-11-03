/**
 * RAG Agent - Retrieval-Augmented Generation Agent
 * Queries the Weaviate vector database and retrieves relevant information
 */

const weaviate = require('weaviate-client');
const { tool } = require('@langchain/core/tools');
const { z } = require('zod');

/**
 * RAG Tool that queries Weaviate database
 */
const ragTool = tool(
  async (input) => {
    console.log(`[RAG Agent] Processing query: ${input.query}`);
    
    try {
      // Connect to Weaviate
      const client = await weaviate.connectToLocal({
        host: process.env.WEAVIATE_HOST || 'localhost',
        port: parseInt(process.env.WEAVIATE_PORT) || 5900,
      });

      const className = 'QADocument';
      const tenantId = process.env.WEAVIATE_TENANT || 'tenant1';

      // Fetch objects from the database
      // Since we don't have an embedding model, we'll use fetchObjects to retrieve all data
      // and then filter based on keyword matching
      const collection = client.collections.get(className);
      
      const result = await collection.withTenant(tenantId).query.fetchObjects({
        limit: 10,
      });

      if (!result.objects || result.objects.length === 0) {
        return JSON.stringify({
          answer: 'No relevant information found in the database.',
          fileIds: [],
          references: [],
        });
      }

      // Simple keyword matching to find relevant documents
      const query = input.query.toLowerCase();
      const relevantDocs = result.objects.filter((obj) => {
        const question = obj.properties.question?.toLowerCase() || '';
        const answer = obj.properties.answer?.toLowerCase() || '';
        return question.includes(query) || answer.includes(query) || 
               query.split(' ').some(word => word.length > 3 && (question.includes(word) || answer.includes(word)));
      });

      if (relevantDocs.length === 0) {
        // If no keyword match, return the first few documents as fallback
        const fallbackDocs = result.objects.slice(0, 3);
        const fileIds = fallbackDocs.map((doc) => doc.properties.fileId);
        const references = fallbackDocs.map((doc) => ({
          fileId: doc.properties.fileId,
          question: doc.properties.question,
          answer: doc.properties.answer,
        }));

        return JSON.stringify({
          answer: `I found some general information in the database. Here are the available topics: ${fallbackDocs.map(d => d.properties.question).join(', ')}`,
          fileIds,
          references,
        });
      }

      // Extract fileIds and build answer from relevant documents
      const fileIds = relevantDocs.map((doc) => doc.properties.fileId);
      const references = relevantDocs.map((doc) => ({
        fileId: doc.properties.fileId,
        question: doc.properties.question,
        answer: doc.properties.answer,
      }));

      // Combine answers from relevant documents
      const combinedAnswer = relevantDocs
        .map((doc) => doc.properties.answer)
        .join(' ');

      console.log(`[RAG Agent] Found ${relevantDocs.length} relevant documents`);

      return JSON.stringify({
        answer: combinedAnswer,
        fileIds,
        references,
      });

    } catch (error) {
      console.error('[RAG Agent] Error:', error);
      return JSON.stringify({
        answer: `Error querying the database: ${error.message}`,
        fileIds: [],
        references: [],
      });
    }
  },
  {
    name: 'rag_tool',
    description: 'Retrieves relevant information from the knowledge base (vector database). Use this when the user asks questions about stored information, documentation, or needs factual answers from the database.',
    schema: z.object({
      query: z.string().describe('The user query to search for in the knowledge base'),
    }),
  }
);

module.exports = { ragTool };
