# Changelog

All notable changes to this project will be documented in this file.

## [2.0.0] - 2025-11-03

### 🎉 Major Refactoring

This release represents a complete refactoring of the codebase to follow industry best practices and SOLID principles.

### ✨ Added

- **Centralized Configuration** (`src/config/index.js`)
  - Single source of truth for all configuration
  - Environment variable validation
  - Helper functions: `get()`, `isDevelopment()`, `isProduction()`

- **Error Handling Utilities** (`src/utils/errors.js`)
  - Custom error classes: `WeaviateError`, `GeminiError`, `AgentError`, etc.
  - `ErrorHandler` utility for consistent error handling
  - Operational vs non-operational error distinction

- **Logging Utility** (`src/utils/logger.js`)
  - Colored console output with timestamps
  - Log levels: ERROR, WARN, INFO, DEBUG
  - Contextual logging with metadata support
  - Child logger creation

- **Schema Module** (`src/schemas/weaviate-schema.js`)
  - Separated schema definition from initialization logic
  - Reusable schema across multiple scripts
  - Sample data exported as module

- **Unit Tests** (`tests/`)
  - Configuration tests
  - Error handling tests
  - Logger tests
  - Schema validation tests
  - Jest configuration

### 🔧 Changed

- **CLI Refactoring**
  - Moved CLI logic from `index.js` to `src/cli.js`
  - Simplified `index.js` to 6 lines (forwards to `src/cli.js`)
  - Integrated with config, logger, and error utilities

- **Script Updates**
  - Refactored `scripts/init-weaviate.js` to use new utilities
  - Uses centralized config, logger, and error classes
  - Imports schema from `src/schemas/weaviate-schema.js`

- **Package Scripts**
  - Renamed `init-db` to `init-weaviate`
  - Renamed `explore-db` to `explore-weaviate`
  - Added `test`, `test:watch`, `test:coverage` scripts

### 🗑️ Removed

- `scripts/test-gemini.js` - No longer needed
- `scripts/check-env.js` - Functionality moved to config validation
- Empty `src/utils/` folder - Replaced with actual utilities
- Redundant documentation files (consolidated)

### 📚 Documentation

- Updated README.md with new structure
- Created CHANGELOG.md (this file)
- Consolidated documentation in `docs/` folder
- Added comprehensive inline code documentation

### 🐛 Fixed

- Chart.js tool now properly called by adding system message to LLM
- Improved tool descriptions for better LLM understanding
- Fixed script naming inconsistencies in package.json

---

## [1.0.0] - 2025-10-31

### 🎉 Initial Release

- LangGraph hierarchical agent system
- Google Gemini AI integration (gemini-2.0-flash)
- Weaviate vector database with multi-tenancy
- RAG (Retrieval-Augmented Generation) implementation
- Chart.js tool for generating chart configurations
- Docker-based Weaviate deployment
- Interactive CLI interface
- Example queries and testing

### Features

- **Delegating Agent** - Main orchestrator using LangGraph
- **RAG Agent** - Retrieves information from Weaviate
- **Chart.js Tool** - Generates chart configurations
- **Multi-tenancy Support** - Data isolation in Weaviate
- **CLI Interface** - Interactive and batch modes

### Components

- `src/agents/delegating-agent.js` - Main agent orchestrator
- `src/agents/rag-agent.js` - RAG implementation
- `src/tools/chartjs-tool.js` - Chart generation tool
- `scripts/init-weaviate.js` - Database initialization
- `scripts/explore-weaviate.js` - Database exploration
- `index.js` - CLI entry point

---

## Version History

- **2.0.0** (2025-11-03) - Major refactoring with best practices
- **1.0.0** (2025-10-31) - Initial release with core functionality
