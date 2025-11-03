# 🤖 LangGraph RAG System

**A hierarchical agent system using LangGraph, LangChain, Weaviate, and Google Gemini AI**

[![Status](https://img.shields.io/badge/status-operational-success)]()
[![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)]()
[![License](https://img.shields.io/badge/license-ISC-blue)]()

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and add your Google Gemini API key

# 3. Start Weaviate database
npm run docker:up

# 4. Initialize database
npm run init-weaviate

# 5. Run examples
npm run examples
```

## 📖 What It Does

This system demonstrates a **hierarchical agent architecture** that:
- ✅ Answers questions using RAG from Weaviate vector database
- ✅ Generates Chart.js configurations
- ✅ Orchestrates multiple tools intelligently
- ✅ Supports multi-tenant data isolation

## 🎯 Example Usage

```bash
# Interactive mode
npm start

# Try these queries:
> What is Weaviate?
> Create a bar chart
> Tell me about multi-tenancy and generate a chart
```

## 🛠️ Available Commands

| Command | Description |
|---------|-------------|
| `npm start` | Interactive CLI |
| `npm run examples` | Run test queries |
| `npm test` | Run unit tests |
| `npm run init-weaviate` | Initialize database |
| `npm run explore-weaviate` | Explore database |
| `npm run view-data` | View database contents |
| `npm run docker:up` | Start Weaviate |
| `npm run docker:down` | Stop Weaviate |

## 🏗️ Architecture

```
User Query → Delegating Agent → [RAG Tool | Chart Tool | Both]
                                      ↓           ↓         ↓
                                  Weaviate   Chart.js  Combined
                                      ↓           ↓         ↓
                                  Formatted Response
```

## 🔧 Configuration

Edit `.env`:
```env
GOOGLE_API_KEY=your_actual_api_key_here
WEAVIATE_HOST=localhost
WEAVIATE_PORT=5900
WEAVIATE_TENANT=tenant1
```

**Get API key:** https://makersuite.google.com/app/apikey

## 📦 Tech Stack

- **LangGraph** - Agent workflow orchestration
- **LangChain** - LLM abstraction
- **Weaviate** - Vector database (v1.33.3)
- **Google Gemini** - gemini-2.0-flash model
- **Node.js** - Runtime environment
- **Docker** - Containerization
- **Jest** - Testing framework

## 📚 Documentation

- **[OVERVIEW.md](docs/OVERVIEW.md)** - Technical overview and development guide
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - Detailed architecture diagrams
- **[CHANGELOG.md](CHANGELOG.md)** - Version history and changes

## 🧪 Testing

```bash
# Run unit tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

## 🐛 Troubleshooting

**Issue:** API key not found  
**Fix:** Add `GOOGLE_API_KEY` to `.env` file

**Issue:** Cannot connect to Weaviate  
**Fix:** Run `npm run docker:up` and wait 15 seconds

**Issue:** No data in database  
**Fix:** Run `npm run init-weaviate`

**For more help, see [docs/OVERVIEW.md](docs/OVERVIEW.md)**

## 📁 Project Structure

```
elunic-langraph-rag/
├── docs/              # Documentation
├── src/               # Source code
│   ├── agents/        # Agent implementations
│   ├── config/        # Configuration
│   ├── schemas/       # Database schemas
│   ├── tools/         # Tool implementations
│   └── utils/         # Utilities (errors, logging)
├── scripts/           # Utility scripts
├── tests/             # Unit tests
└── index.js           # Entry point
```

## 📄 License

ISC

## 👤 Author

Muhammad Mohsin Zafar

---

**📘 For detailed documentation, see [docs/OVERVIEW.md](docs/OVERVIEW.md)**
