/**
 * Weaviate Database Explorer
 * Simple script to explore and view data in your Weaviate database
 */

require('dotenv').config();
const weaviate = require('weaviate-client');

async function exploreWeaviate() {
  try {
    console.log('\n' + '='.repeat(70));
    console.log('🔍 WEAVIATE DATABASE EXPLORER');
    console.log('='.repeat(70) + '\n');

    // Connect to Weaviate
    const client = await weaviate.connectToLocal({
      host: process.env.WEAVIATE_HOST || 'localhost',
      port: parseInt(process.env.WEAVIATE_PORT) || 5900,
    });

    console.log('✅ Connected to Weaviate!\n');

    // 1. Get Meta Information
    console.log('📊 META INFORMATION');
    console.log('-'.repeat(70));
    const meta = await client.getMeta();
    console.log('Version:', meta.version);
    console.log('Hostname:', meta.hostname);
    console.log('\n');

    // 2. Get Collections
    console.log('📋 COLLECTIONS INFORMATION');
    console.log('-'.repeat(70));
    const className = 'QADocument';
    
    try {
      const collections = await client.collections.listAll();
      if (Object.keys(collections).length > 0) {
        for (const [name, collectionConfig] of Object.entries(collections)) {
          console.log(`\nCollection: ${name}`);
          console.log(`Multi-Tenancy: ${collectionConfig.multiTenancy?.enabled ? 'Enabled' : 'Disabled'}`);
          
          if (collectionConfig.properties) {
            console.log('\nProperties:');
            collectionConfig.properties.forEach((prop) => {
              console.log(`  - ${prop.name} (${prop.dataType})`);
            });
          }
        }
      } else {
        console.log('No collections found.');
      }
    } catch (error) {
      console.log('Could not retrieve collections:', error.message);
    }
    console.log('\n');

    // 3. Get Tenants
    console.log('👥 TENANTS');
    console.log('-'.repeat(70));
    try {
      const collection = client.collections.get(className);
      const tenants = await collection.tenants.get();
      if (tenants && tenants.length > 0) {
        tenants.forEach((tenant) => {
          console.log(`  - ${tenant.name} (Activity Status: ${tenant.activityStatus || 'ACTIVE'})`);
        });
      } else {
        console.log('No tenants found.');
      }
    } catch (error) {
      console.log('Could not retrieve tenants:', error.message);
    }
    console.log('\n');

    // 4. Get Objects
    console.log('📦 OBJECTS IN DATABASE');
    console.log('-'.repeat(70));
    const tenantId = process.env.WEAVIATE_TENANT || 'tenant1';
    
    try {
      const collection = client.collections.get(className);
      const result = await collection.withTenant(tenantId).query.fetchObjects({
        limit: 100,
      });

      if (result.objects && result.objects.length > 0) {
        console.log(`Found ${result.objects.length} object(s) in tenant '${tenantId}':\n`);
        
        result.objects.forEach((obj, index) => {
          console.log(`[${index + 1}] Object ID: ${obj.uuid}`);
          console.log(`    File ID: ${obj.properties.fileId}`);
          console.log(`    Question: ${obj.properties.question}`);
          console.log(`    Answer: ${obj.properties.answer.substring(0, 80)}${obj.properties.answer.length > 80 ? '...' : ''}`);
          console.log('');
        });
      } else {
        console.log(`No objects found in tenant '${tenantId}'.`);
        console.log('Run "npm run init-db" to add sample data.');
      }
    } catch (error) {
      console.log('Error fetching objects:', error.message);
    }
    console.log('\n');

    // 5. Statistics
    console.log('📈 STATISTICS');
    console.log('-'.repeat(70));
    try {
      const collection = client.collections.get(className);
      const result = await collection.withTenant(tenantId).query.fetchObjects({
        limit: 1000,
      });
      console.log(`Total objects in '${tenantId}': ${result.objects?.length || 0}`);
    } catch (error) {
      console.log('Could not retrieve statistics:', error.message);
    }

    console.log('\n' + '='.repeat(70));
    console.log('✅ Exploration complete!');
    console.log('='.repeat(70) + '\n');

  } catch (error) {
    console.error('\n❌ Error exploring Weaviate:');
    console.error(error.message);
    console.error('\nMake sure:');
    console.error('1. Docker is running');
    console.error('2. Weaviate is started: npm run docker:up');
    console.error('3. Database is initialized: npm run init-db\n');
    process.exit(1);
  }
}

// Run the explorer
exploreWeaviate();
