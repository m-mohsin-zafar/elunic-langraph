/**
 * Check environment variables
 */

require('dotenv').config({ path: '.env' });

console.log('\n🔍 Environment Variables Check\n');
console.log('='.repeat(60));

const requiredVars = [
  'GOOGLE_API_KEY',
  'WEAVIATE_HOST',
  'WEAVIATE_PORT',
  'WEAVIATE_TENANT',
];

let allPresent = true;

requiredVars.forEach(varName => {
  const value = process.env[varName];
  const status = value ? '✅' : '❌';
  const display = value ? (varName === 'GOOGLE_API_KEY' ? `${value.substring(0, 10)}...` : value) : 'NOT SET';
  
  console.log(`${status} ${varName}: ${display}`);
  
  if (!value) {
    allPresent = false;
  }
});

console.log('='.repeat(60));

if (!allPresent) {
  console.log('\n⚠️  Some required environment variables are missing!');
  console.log('\n📝 To fix:');
  console.log('1. Copy .env.example to .env');
  console.log('2. Edit .env and add your GOOGLE_API_KEY');
  console.log('3. Make sure all variables are set\n');
  process.exit(1);
} else {
  console.log('\n✅ All required environment variables are set!\n');
}
