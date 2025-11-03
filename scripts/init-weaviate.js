/**
 * Weaviate Database Initialization Script
 * Initializes the database schema and inserts sample data
 */

const weaviate = require('weaviate-client');
const { config } = require('../src/config');
const { createLogger } = require('../src/utils/logger');
const { qaDocumentSchema, sampleData } = require('../src/schemas/weaviate-schema');
const { WeaviateConnectionError, WeaviateSchemaError } = require('../src/utils/errors');

const logger = createLogger('InitDB');

async function main() {
  try {
    logger.info('Starting Weaviate database initialization...');

    // Connect to Weaviate
    logger.info('Connecting to Weaviate...', {
      host: config.weaviate.host,
      port: config.weaviate.port,
    });

    const client = await weaviate.connectToLocal({
      host: config.weaviate.host,
      port: config.weaviate.port,
    });

    const readiness = await client.isReady();
    if (!readiness) {
      throw new WeaviateConnectionError('Weaviate is not ready');
    }
    logger.success('Connected to Weaviate successfully');

    const className = qaDocumentSchema.name;
    const tenantId = config.weaviate.tenant;

    // Drop existing collection if it exists
    try {
      await client.collections.delete(className);
      logger.info(`Deleted existing collection '${className}'`);
    } catch (error) {
      logger.debug(`Collection '${className}' did not exist, skipping deletion`);
    }

    // Create collection using schema
    logger.info(`Creating collection '${className}'...`);
    try {
      await client.collections.create(qaDocumentSchema);
      logger.success(`Collection '${className}' created successfully`);
    } catch (error) {
      throw new WeaviateSchemaError(`Failed to create collection: ${error.message}`);
    }

    // Create tenant
    logger.info(`Creating tenant '${tenantId}'...`);
    const collection = client.collections.get(className);
    await collection.tenants.create([{ name: tenantId }]);
    logger.success(`Tenant '${tenantId}' created successfully`);

    // Insert sample data
    logger.info(`Inserting ${sampleData.length} sample entries...`);
    const collectionWithTenant = collection.withTenant(tenantId);
    
    for (const entry of sampleData) {
      await collectionWithTenant.data.insert(entry);
      logger.debug(`Inserted entry with fileId: ${entry.fileId}`);
    }
    logger.success(`Successfully inserted ${sampleData.length} sample entries`);

    logger.success('✅ Database initialization complete!');

  } catch (err) {
    logger.error('❌ Database initialization failed', {
      error: err.message,
      stack: err.stack,
    });
    process.exit(1);
  }
}

main();
