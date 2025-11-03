/**
 * CLI Interface
 * Provides command-line interface for testing the LangGraph agent system
 */

const readline = require('readline');
const { config, validateConfig } = require('./config');
const { createLogger } = require('./utils/logger');
const { processQuery } = require('./agents/delegating-agent');
const { ErrorHandler } = require('./utils/errors');

const logger = createLogger('CLI');

/**
 * Display welcome message and instructions
 */
function displayWelcome() {
  console.log('\n' + '='.repeat(70));
  console.log('  LangGraph RAG System with Hierarchical Agents');
  console.log('='.repeat(70));
  console.log('\nAvailable capabilities:');
  console.log('  1. Query the knowledge base (RAG)');
  console.log('  2. Generate Chart.js configurations');
  console.log('  3. Combine both capabilities in a single query');
  console.log('\nExample queries:');
  console.log('  - "What is Weaviate?"');
  console.log('  - "Create a bar chart"');
  console.log('  - "Tell me about RAG and create a chart"');
  console.log('  - "How does multi-tenancy work?"');
  console.log('\nType "exit" or "quit" to end the session.');
  console.log('='.repeat(70) + '\n');
}

/**
 * Format and display the response
 */
function displayResponse(response) {
  console.log('\n' + '-'.repeat(70));
  console.log('RESPONSE:');
  console.log('-'.repeat(70));
  
  if (response.answer) {
    console.log('\n📝 Answer:');
    console.log(response.answer);
  }
  
  if (response.fileIds && response.fileIds.length > 0) {
    console.log('\n📎 File IDs Referenced:');
    response.fileIds.forEach((fileId) => {
      console.log(`  - ${fileId}`);
    });
  }
  
  if (response.references && response.references.length > 0) {
    console.log('\n📚 References:');
    response.references.forEach((ref, index) => {
      console.log(`\n  [${index + 1}] File: ${ref.fileId}`);
      console.log(`      Q: ${ref.question}`);
      console.log(`      A: ${ref.answer.substring(0, 100)}${ref.answer.length > 100 ? '...' : ''}`);
    });
  }
  
  if (response.chartConfig) {
    console.log('\n📊 Chart.js Configuration:');
    console.log(JSON.stringify(response.chartConfig, null, 2));
  }
  
  if (response.error) {
    console.log('\n❌ Error:');
    console.log(response.error);
  }
  
  console.log('\n' + '-'.repeat(70) + '\n');
}

/**
 * Run example queries for testing
 */
async function runExamples() {
  logger.info('Running example queries...');
  
  const examples = [
    'What is Weaviate?',
    'Create a bar chart for me',
    'Tell me about multi-tenancy and also generate a chart',
  ];
  
  for (const query of examples) {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`Example Query: "${query}"`);
    console.log('='.repeat(70));
    
    try {
      const response = await processQuery(query);
      displayResponse(response);
    } catch (error) {
      logger.error('Failed to process example query', { query, error: error.message });
      const errorResponse = ErrorHandler.handle(error);
      displayResponse(errorResponse.error);
    }
    
    // Wait a bit between queries to avoid rate limiting
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  
  logger.success('Example queries completed!');
}

/**
 * Interactive CLI mode
 */
async function interactiveMode() {
  displayWelcome();
  
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const askQuestion = () => {
    rl.question('Your query: ', async (query) => {
      const trimmedQuery = query.trim();
      
      if (!trimmedQuery) {
        askQuestion();
        return;
      }
      
      if (trimmedQuery.toLowerCase() === 'exit' || trimmedQuery.toLowerCase() === 'quit') {
        console.log('\n👋 Goodbye!\n');
        rl.close();
        return;
      }
      
      try {
        const response = await processQuery(trimmedQuery);
        displayResponse(response);
      } catch (error) {
        logger.error('Failed to process query', { query: trimmedQuery, error: error.message });
        const errorResponse = ErrorHandler.handle(error);
        displayResponse(errorResponse.error);
      }
      
      askQuestion();
    });
  };

  askQuestion();
}

/**
 * Main function
 */
async function main() {
  try {
    // Validate configuration
    validateConfig();
    logger.info('Configuration validated successfully');
  } catch (error) {
    logger.error('Configuration validation failed', { error: error.message });
    console.error('❌ Error: ' + error.message);
    console.error('Please check your .env file and ensure all required variables are set.');
    process.exit(1);
  }

  // Check command line arguments
  const args = process.argv.slice(2);
  
  if (args.includes('--examples') || args.includes('-e')) {
    // Run example queries
    await runExamples();
    process.exit(0);
  } else if (args.length > 0 && !args[0].startsWith('-')) {
    // Single query mode
    const query = args.join(' ');
    logger.info('Processing single query', { query });
    
    try {
      const response = await processQuery(query);
      displayResponse(response);
      process.exit(0);
    } catch (error) {
      logger.error('Failed to process query', { query, error: error.message });
      const errorResponse = ErrorHandler.handle(error);
      displayResponse(errorResponse.error);
      process.exit(1);
    }
  } else {
    // Interactive mode
    await interactiveMode();
  }
}

// Run the application
// Check if this is the main module OR if it's being required from index.js
const isMainModule = require.main === module || 
                     (require.main && require.main.filename.endsWith('index.js'));

if (isMainModule) {
  main().catch((error) => {
    logger.error('Fatal error', { error: error.message, stack: error.stack });
    process.exit(1);
  });
}

module.exports = { displayResponse, runExamples, interactiveMode, main };
