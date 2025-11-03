# 📚 LangGraph RAG System - Technical Overview

**Version:** 2.0.0  
**Last Updated:** November 3, 2025

---

## 📖 Table of Contents

1. [System Overview](#system-overview)
2. [Architecture](#architecture)
3. [Project Structure](#project-structure)
4. [Core Components](#core-components)
5. [Configuration](#configuration)
6. [Error Handling](#error-handling)
7. [Logging](#logging)
8. [Testing](#testing)
9. [Development Guide](#development-guide)
10. [Best Practices](#best-practices)

---

## System Overview

This system demonstrates a **hierarchical agent architecture** using LangGraph, LangChain, Weaviate vector database, and Google Gemini AI.

### Key Features

- ✅ **Hierarchical Agent System** - LangGraph-based workflow orchestration
- ✅ **RAG Implementation** - Retrieval-Augmented Generation with Weaviate
- ✅ **Multi-Tool Orchestration** - Chart.js generation and knowledge retrieval
- ✅ **Multi-Tenancy** - Data isolation in Weaviate
- ✅ **Production-Ready** - Comprehensive error handling and logging
- ✅ **Well-Tested** - Unit tests with Jest

### Tech Stack

- **LangGraph** - Agent workflow orchestration
- **LangChain** - LLM abstraction layer
- **Weaviate** - Vector database (v1.33.3)
- **Google Gemini** - gemini-2.0-flash model
- **Node.js** - Runtime environment
- **Docker** - Containerization
- **Jest** - Testing framework

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────┐
│              CLI Interface                  │
│         (src/cli.js)                        │
└──────────────────┬──────────────────────────┘
                   │
                   ↓
┌─────────────────────────────────────────────┐
│         Delegating Agent                    │
│    (src/agents/delegating-agent.js)         │
│  - Analyzes queries                         │
│  - Decides which tools to call              │
│  - Orchestrates workflow                    │
└──────────────┬──────────────────┬───────────┘
               │                  │
       ┌───────▼────────┐  ┌─────▼──────────┐
       │   RAG Agent    │  │  ChartJS Tool  │
       │  (Weaviate)    │  │   (Mocked)     │
       └───────┬────────┘  └────────────────┘
               │
               ↓
       ┌───────────────┐
       │   Weaviate    │
       │   Database    │
       │ (Multi-tenant)│
       └───────────────┘
```

### Agent Workflow

```
User Query
    ↓
[System Message] → Instructs LLM about available tools
    ↓
[Delegating Agent] → Analyzes query with Gemini
    ↓
Decision: Which tools to call?
    ├─ RAG Tool → Search Weaviate → Return references
    ├─ Chart Tool → Generate config → Return Chart.js
    └─ Both → Execute in parallel → Combine results
    ↓
[Format Response] → Structure output
    ↓
Return to User
```

### LangGraph State Flow

```
START
  ↓
[Agent Node] - Analyze query, decide tools
  ↓
Decision: Need tools?
  ├─ Yes → [Tool Node] → Execute tools → [Agent Node] (loop)
  └─ No  → [Format Node] → Structure response → END
```

---

## Project Structure

```
elunic-langraph-rag/
├── docs/
│   ├── OVERVIEW.md           # This file - Technical overview
│   ├── ARCHITECTURE.md       # Detailed architecture diagrams
│   └── instructions.txt      # Original requirements
├── scripts/
│   ├── init-weaviate.js      # Database initialization
│   ├── explore-weaviate.js   # Database exploration
│   └── view-data.js           # Quick data viewer
├── src/
│   ├── agents/
│   │   ├── delegating-agent.js  # Main orchestrator
│   │   └── rag-agent.js          # RAG implementation
│   ├── config/
│   │   └── index.js              # Centralized configuration
│   ├── schemas/
│   │   └── weaviate-schema.js    # Database schema
│   ├── tools/
│   │   └── chartjs-tool.js       # Chart generation
│   ├── utils/
│   │   ├── errors.js             # Error classes
│   │   └── logger.js             # Logging utility
│   └── cli.js                    # CLI interface
├── tests/
│   ├── config.test.js
│   ├── errors.test.js
│   ├── logger.test.js
│   └── schema.test.js
├── index.js                      # Entry point (forwards to src/cli.js)
├── docker-compose.yml            # Weaviate configuration
├── package.json                  # Dependencies and scripts
├── CHANGELOG.md                  # Version history
└── README.md                     # Quick start guide
```

---

## Core Components

### 1. Delegating Agent

**File:** `src/agents/delegating-agent.js`

**Responsibilities:**
- Receives user queries
- Analyzes intent using Gemini AI
- Decides which tools to call
- Orchestrates tool execution
- Formats final response

**Key Features:**
- System message guides LLM on tool usage
- Supports parallel and sequential tool execution
- Handles errors gracefully
- Formats responses with references and chart configs

### 2. RAG Agent

**File:** `src/agents/rag-agent.js`

**Responsibilities:**
- Queries Weaviate vector database
- Retrieves relevant documents
- Returns answers with file references

**Key Features:**
- Multi-tenant support
- Keyword-based search (no embeddings required)
- Returns structured responses with references

### 3. Chart.js Tool

**File:** `src/tools/chartjs-tool.js`

**Responsibilities:**
- Generates Chart.js configurations
- Returns mock chart data

**Key Features:**
- Mocked implementation (returns fixed config)
- Can be extended for dynamic chart generation
- Supports various chart types

### 4. Configuration Module

**File:** `src/config/index.js`

**Responsibilities:**
- Centralized configuration management
- Environment variable validation
- Type conversion and defaults

**Configuration Sections:**
```javascript
config.weaviate   // Database settings
config.gemini     // AI model settings
config.app        // Application settings
config.agent      // Agent behavior
config.rag        // RAG-specific settings
```

### 5. Error Handling

**File:** `src/utils/errors.js`

**Custom Error Classes:**
- `WeaviateError` - Database errors
- `GeminiError` - AI API errors
- `AgentError` - Agent execution errors
- `ValidationError` - Input validation
- `ConfigError` - Configuration issues

**ErrorHandler Utility:**
- Formats errors consistently
- Distinguishes operational vs non-operational errors
- Provides structured error responses

### 6. Logging

**File:** `src/utils/logger.js`

**Features:**
- Colored console output
- Log levels: ERROR, WARN, INFO, DEBUG
- Contextual logging
- Metadata support
- Child logger creation

**Usage:**
```javascript
const logger = createLogger('MyModule');
logger.info('Starting process...');
logger.error('Failed', { error: err.message });
```

---

## Configuration

### Environment Variables

```env
# Weaviate Configuration
WEAVIATE_HOST=localhost
WEAVIATE_PORT=5900
WEAVIATE_GRPC_PORT=50051
WEAVIATE_SCHEME=http
WEAVIATE_TENANT=tenant1

# Google Gemini API
GOOGLE_API_KEY=your_api_key_here

# Application
NODE_ENV=development
LOG_LEVEL=info
```

### Accessing Configuration

```javascript
const { config } = require('./src/config');

// Direct access
const host = config.weaviate.host;

// Using get() helper
const model = config.get('gemini.model');

// Environment checks
if (config.isDevelopment()) {
  // Development-specific code
}
```

---

## Error Handling

### Creating Custom Errors

```javascript
const { WeaviateConnectionError } = require('./src/utils/errors');

throw new WeaviateConnectionError('Failed to connect');
```

### Handling Errors

```javascript
const { ErrorHandler } = require('./src/utils/errors');

try {
  // Your code
} catch (error) {
  const response = ErrorHandler.handle(error);
  logger.error('Operation failed', response.error);
}
```

---

## Logging

### Creating Loggers

```javascript
const { createLogger } = require('./src/utils/logger');

const logger = createLogger('MyModule');
```

### Logging Messages

```javascript
logger.info('Process started');
logger.warn('Deprecated feature used');
logger.error('Operation failed', { error: err.message });
logger.debug('Debug info', { data: someData });
logger.success('Operation completed');
```

### Child Loggers

```javascript
const childLogger = logger.child('SubModule');
childLogger.info('Child logger message');
```

---

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test Structure

```javascript
describe('Module Name', () => {
  test('should do something', () => {
    // Arrange
    const input = 'test';
    
    // Act
    const result = someFunction(input);
    
    // Assert
    expect(result).toBe('expected');
  });
});
```

### Writing Tests

1. **Unit Tests** - Test individual functions/classes
2. **Integration Tests** - Test component interactions
3. **E2E Tests** - Test complete workflows

---

## Development Guide

### Adding New Tools

1. Create tool file in `src/tools/`:

```javascript
const { tool } = require('@langchain/core/tools');
const { z } = require('zod');

const myTool = tool(
  async ({ input }) => {
    // Tool logic
    return JSON.stringify({ result: 'data' });
  },
  {
    name: 'my_tool',
    description: 'Description for LLM',
    schema: z.object({
      input: z.string().describe('Input parameter'),
    }),
  }
);

module.exports = { myTool };
```

2. Add to delegating agent:

```javascript
const { myTool } = require('../tools/my-tool');
const tools = [chartJsTool, ragTool, myTool];
```

### Adding Configuration

1. Update `src/config/index.js`:

```javascript
const config = {
  // ... existing config
  myFeature: {
    enabled: process.env.MY_FEATURE_ENABLED === 'true',
    timeout: parseInt(process.env.MY_FEATURE_TIMEOUT, 10) || 5000,
  },
};
```

### Adding Error Types

1. Update `src/utils/errors.js`:

```javascript
class MyFeatureError extends AppError {
  constructor(message = 'My feature error') {
    super(message, 500);
  }
}

module.exports = {
  // ... existing exports
  MyFeatureError,
};
```

---

## Best Practices

### Code Organization

- ✅ Follow Single Responsibility Principle
- ✅ Keep functions small and focused
- ✅ Use meaningful names
- ✅ Add JSDoc comments
- ✅ Organize imports logically

### Error Handling

- ✅ Use custom error classes
- ✅ Provide meaningful error messages
- ✅ Log errors with context
- ✅ Handle errors at appropriate levels
- ✅ Don't swallow errors silently

### Configuration

- ✅ Use centralized config module
- ✅ Validate environment variables
- ✅ Provide sensible defaults
- ✅ Document all config options
- ✅ Use type conversion

### Logging

- ✅ Use appropriate log levels
- ✅ Include context in logs
- ✅ Don't log sensitive data
- ✅ Use structured logging
- ✅ Create contextual loggers

### Testing

- ✅ Write tests for new features
- ✅ Test edge cases
- ✅ Keep tests focused
- ✅ Use descriptive test names
- ✅ Maintain high coverage

---

## Additional Resources

- [LangGraph Documentation](https://langchain-ai.github.io/langgraph/)
- [LangChain Documentation](https://js.langchain.com/)
- [Weaviate Documentation](https://weaviate.io/developers/weaviate)
- [Google Gemini API](https://ai.google.dev/)
- [Jest Documentation](https://jestjs.io/)

---

**For detailed architecture diagrams, see [`ARCHITECTURE.md`](./ARCHITECTURE.md)**  
**For version history, see [`../CHANGELOG.md`](../CHANGELOG.md)**  
**For quick start guide, see [`../README.md`](../README.md)**
