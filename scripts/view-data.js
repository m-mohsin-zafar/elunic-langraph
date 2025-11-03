/**
 * Quick script to view all data in the database
 */

require('dotenv').config();
const weaviate = require('weaviate-client');

async function viewData() {
  try {
    const client = await weaviate.connectToLocal({
      host: process.env.WEAVIATE_HOST || 'localhost',
      port: parseInt(process.env.WEAVIATE_PORT) || 5900,
    });

    console.log('\n📦 DATABASE CONTENTS\n');
    console.log('='.repeat(80));

    const className = 'QADocument';
    const tenantId = process.env.WEAVIATE_TENANT || 'tenant1';
    
    const collection = client.collections.get(className);
    const result = await collection.withTenant(tenantId).query.fetchObjects({
      limit: 100,
    });

    if (result.objects && result.objects.length > 0) {
      console.log(`\nFound ${result.objects.length} entries in tenant '${tenantId}':\n`);
      
      result.objects.forEach((obj, index) => {
        console.log(`\n[${ index + 1}] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        console.log(`📄 File ID:   ${obj.properties.fileId}`);
        console.log(`❓ Question:  ${obj.properties.question}`);
        console.log(`💡 Answer:    ${obj.properties.answer}`);
        console.log(`🆔 Object ID: ${obj.uuid}`);
      });
      
      console.log('\n' + '='.repeat(80));
      console.log(`\n✅ Total: ${result.objects.length} entries\n`);
    } else {
      console.log(`\n⚠️  No data found in tenant '${tenantId}'`);
      console.log('Run "npm run init-db" to add sample data.\n');
    }

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\nMake sure Weaviate is running: npm run docker:up\n');
  }
}

viewData();
