# System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│                    (CLI / Interactive Mode)                     │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                      MAIN APPLICATION                           │
│                        (index.js)                               │
│  - Query routing                                                │
│  - Response formatting                                          │
│  - Error handling                                               │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                    DELEGATING AGENT                             │
│                   (LangGraph Workflow)                          │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  1. Agent Node (Google Gemini)                           │  │
│  │     - Analyzes user query                                │  │
│  │     - Determines tool requirements                       │  │
│  │     - Generates tool calls                               │  │
│  └─────────────────────┬────────────────────────────────────┘  │
│                        │                                        │
│                        ↓                                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  2. Decision Node                                        │  │
│  │     - Should continue to tools?                          │  │
│  │     - Or generate final response?                        │  │
│  └─────────────────────┬────────────────────────────────────┘  │
│                        │                                        │
│         ┌──────────────┴──────────────┐                        │
│         ↓                              ↓                        │
│  ┌─────────────┐              ┌──────────────┐                 │
│  │  3a. Tools  │              │ 3b. Format   │                 │
│  │     Node    │              │    Response  │                 │
│  └──────┬──────┘              └──────────────┘                 │
│         │                                                       │
│         └──────────→ Loop back to Agent Node                   │
│                                                                 │
└────────────────────────────┬────────────────────────────────────┘
                             │
              ┌──────────────┴──────────────┐
              ↓                             ↓
┌─────────────────────────┐   ┌─────────────────────────┐
│      RAG TOOL           │   │    CHART.JS TOOL        │
│   (rag-agent.js)        │   │  (chartjs-tool.js)      │
│                         │   │                         │
│  - Receives query       │   │  - Receives description │
│  - Connects to Weaviate │   │  - Generates fixed      │
│  - Performs keyword     │   │    Chart.js config      │
│    search               │   │  - Returns JSON         │
│  - Returns answer +     │   │                         │
│    fileIds + references │   │                         │
└────────┬────────────────┘   └─────────────────────────┘
         │
         ↓
┌─────────────────────────┐
│   WEAVIATE DATABASE     │
│   (Docker Container)    │
│                         │
│  - Multi-tenancy        │
│  - QADocument class     │
│  - Sample Q&A data      │
└─────────────────────────┘
```

## Data Flow Diagram

### Scenario 1: RAG Query Only

```
User: "What is Weaviate?"
   │
   ↓
[Delegating Agent]
   │
   ├─→ Gemini analyzes: "This needs database info"
   │
   ↓
[Tool Node]
   │
   ├─→ Calls RAG Tool
   │
   ↓
[RAG Tool]
   │
   ├─→ Connects to Weaviate
   ├─→ Searches for "Weaviate"
   ├─→ Finds file001
   │
   ↓
[Returns]
   {
     answer: "Weaviate is an open-source...",
     fileIds: ["file001"],
     references: [...]
   }
```

### Scenario 2: Chart Query Only

```
User: "Create a bar chart"
   │
   ↓
[Delegating Agent]
   │
   ├─→ Gemini analyzes: "This needs chart generation"
   │
   ↓
[Tool Node]
   │
   ├─→ Calls Chart Tool
   │
   ↓
[Chart Tool]
   │
   ├─→ Generates fixed config
   │
   ↓
[Returns]
   {
     answer: "Here's your chart",
     chartConfig: {...}
   }
```

### Scenario 3: Combined Query (Parallel Execution)

```
User: "Tell me about RAG and create a chart"
   │
   ↓
[Delegating Agent]
   │
   ├─→ Gemini analyzes: "Needs both RAG and chart"
   │
   ↓
[Tool Node - Parallel Execution]
   │
   ├─→ Calls RAG Tool ────────┐
   │                          │
   ├─→ Calls Chart Tool ──────┤
   │                          │
   ↓                          ↓
[RAG Tool]              [Chart Tool]
   │                          │
   ├─→ Queries DB             ├─→ Generates config
   │                          │
   └──────────┬───────────────┘
              │
              ↓
        [Combines Results]
              │
              ↓
         [Returns]
           {
             answer: "RAG is...",
             fileIds: ["file003"],
             references: [...],
             chartConfig: {...}
           }
```

## LangGraph State Machine

```
┌─────────┐
│  START  │
└────┬────┘
     │
     ↓
┌─────────────────┐
│  AGENT NODE     │
│  (Analyze)      │
└────┬────────────┘
     │
     ↓
┌─────────────────┐
│  CONDITIONAL    │
│  EDGE           │
└────┬────────────┘
     │
     ├─→ [tools_needed] ──→ ┌──────────────┐
     │                      │  TOOL NODE   │
     │                      │  (Execute)   │
     │                      └──────┬───────┘
     │                             │
     │                             ↓
     │                      [Loop back to AGENT]
     │
     └─→ [no_tools] ──────→ ┌──────────────┐
                            │  FORMAT NODE │
                            │  (Finalize)  │
                            └──────┬───────┘
                                   │
                                   ↓
                            ┌──────────────┐
                            │     END      │
                            └──────────────┘
```

## Component Interaction Sequence

```
┌──────┐    ┌──────────┐    ┌─────────┐    ┌─────────┐    ┌──────────┐
│ User │    │  Index   │    │Delegating│   │  Tools  │    │ Weaviate │
│      │    │   .js    │    │  Agent   │   │         │    │          │
└──┬───┘    └────┬─────┘    └────┬────┘    └────┬────┘    └────┬─────┘
   │             │                │              │              │
   │─ Query ────→│                │              │              │
   │             │                │              │              │
   │             │─ processQuery ─→              │              │
   │             │                │              │              │
   │             │                │─ Analyze ───→│              │
   │             │                │              │              │
   │             │                │←─ Tool Call ─│              │
   │             │                │              │              │
   │             │                │              │─ Execute ───→│
   │             │                │              │              │
   │             │                │              │←─ Results ───│
   │             │                │              │              │
   │             │                │←─ Response ──│              │
   │             │                │              │              │
   │             │←─ Final Result ─              │              │
   │             │                │              │              │
   │←─ Display ──│                │              │              │
   │             │                │              │              │
```

## File Structure & Responsibilities

```
elunic-langraph-rag/
│
├── index.js                          [Entry Point]
│   ├─ CLI interface
│   ├─ Query routing
│   └─ Response display
│
├── src/
│   ├── agents/
│   │   ├── delegating-agent.js      [Orchestrator]
│   │   │   ├─ LangGraph workflow
│   │   │   ├─ State management
│   │   │   ├─ Tool coordination
│   │   │   └─ Response formatting
│   │   │
│   │   └── rag-agent.js             [RAG Tool]
│   │       ├─ Weaviate connection
│   │       ├─ Query processing
│   │       └─ Result formatting
│   │
│   └── tools/
│       └── chartjs-tool.js          [Chart Tool]
│           └─ Config generation
│
├── scripts/
│   └── init-weaviate.js             [DB Setup]
│       ├─ Schema creation
│       ├─ Tenant creation
│       └─ Data insertion
│
└── schema/
    └── weaviate-schema.js           [Schema Definition]
        └─ QADocument class
```

## Technology Stack Layers

```
┌─────────────────────────────────────────────┐
│           User Interface Layer              │
│         (CLI, Interactive Mode)             │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│         Application Layer                   │
│    (index.js, Response Formatting)          │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│          Agent Orchestration Layer          │
│         (LangGraph, Delegating Agent)       │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│            LLM Layer                        │
│         (Google Gemini Pro)                 │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│            Tool Layer                       │
│      (RAG Tool, Chart.js Tool)              │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│          Data Layer                         │
│    (Weaviate Vector Database)               │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│       Infrastructure Layer                  │
│           (Docker)                          │
└─────────────────────────────────────────────┘
```

## State Management

### LangGraph State Structure

```javascript
{
  messages: [
    HumanMessage("What is Weaviate?"),
    AIMessage("..."),
    ToolMessage("...")
  ],
  chartConfig: null | {...},
  ragResponse: null | {...},
  finalAnswer: {
    answer: string,
    references: [...],
    fileIds: [...],
    chartConfig: {...}
  }
}
```

## Decision Logic Flow

```
User Query
    │
    ↓
┌───────────────────────────────────┐
│  Gemini Analyzes Query Intent     │
└───────────────┬───────────────────┘
                │
    ┌───────────┼───────────┐
    │           │           │
    ↓           ↓           ↓
┌────────┐  ┌────────┐  ┌────────┐
│  RAG   │  │ Chart  │  │ Direct │
│ Needed │  │ Needed │  │ Answer │
└───┬────┘  └───┬────┘  └───┬────┘
    │           │           │
    └─────┬─────┘           │
          │                 │
          ↓                 ↓
    ┌──────────┐      ┌──────────┐
    │   Call   │      │  Return  │
    │  Tools   │      │  Direct  │
    └────┬─────┘      └──────────┘
         │
         ↓
    ┌──────────┐
    │ Combine  │
    │ Results  │
    └────┬─────┘
         │
         ↓
    ┌──────────┐
    │  Format  │
    │ Response │
    └──────────┘
```

## Error Handling Flow

```
┌─────────────┐
│   Request   │
└──────┬──────┘
       │
       ↓
┌──────────────────┐
│  Validate Input  │
└──────┬───────────┘
       │
       ↓
┌──────────────────┐     Error ──→ ┌──────────────┐
│  Execute Agent   │ ──────────→   │ Error Handler│
└──────┬───────────┘               └──────┬───────┘
       │                                  │
       ↓                                  ↓
┌──────────────────┐               ┌──────────────┐
│  Tool Execution  │     Error ──→ │   Fallback   │
└──────┬───────────┘     ──────→   │   Response   │
       │                            └──────────────┘
       ↓
┌──────────────────┐
│  Format Response │
└──────┬───────────┘
       │
       ↓
┌──────────────────┐
│  Return to User  │
└──────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────────────┐
│         Development Machine (Windows)        │
│                                             │
│  ┌───────────────────────────────────────┐ │
│  │         Node.js Application           │ │
│  │                                       │ │
│  │  ┌─────────────────────────────────┐ │ │
│  │  │   LangGraph Agent System        │ │ │
│  │  └─────────────────────────────────┘ │ │
│  │                                       │ │
│  │  ┌─────────────────────────────────┐ │ │
│  │  │   Google Gemini API Client      │ │ │
│  │  └─────────────────────────────────┘ │ │
│  └───────────────┬───────────────────────┘ │
│                  │                         │
│  ┌───────────────▼───────────────────────┐ │
│  │       Docker Desktop                  │ │
│  │                                       │ │
│  │  ┌─────────────────────────────────┐ │ │
│  │  │   Weaviate Container            │ │ │
│  │  │   Port: 5900                    │ │ │
│  │  └─────────────────────────────────┘ │ │
│  └───────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
         │                    │
         │                    │
         ↓                    ↓
┌──────────────────┐  ┌──────────────────┐
│  Google Gemini   │  │  Local Storage   │
│      API         │  │  (Weaviate Data) │
└──────────────────┘  └──────────────────┘
```

---

This architecture provides:
- ✅ Modularity
- ✅ Scalability
- ✅ Maintainability
- ✅ Testability
- ✅ Extensibility
