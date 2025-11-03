/**
 * Delegating Agent - Main orchestrator that decides which tools to use
 * Uses LangGraph to manage the agent workflow
 */

const { ChatGoogleGenerativeAI } = require('@langchain/google-genai');
const { StateGraph, END } = require('@langchain/langgraph');
const { ToolNode } = require('@langchain/langgraph/prebuilt');
const { BaseMessage, HumanMessage, AIMessage, SystemMessage } = require('@langchain/core/messages');
const { chartJsTool } = require('../tools/chartjs-tool');
const { ragTool } = require('./rag-agent');

/**
 * Define the state structure for the agent graph
 */
class AgentState {
  constructor() {
    this.messages = [];
    this.chartConfig = null;
    this.ragResponse = null;
    this.finalAnswer = null;
  }
}

/**
 * Creates and configures the delegating agent
 */
function createDelegatingAgent() {
  // Initialize the LLM with Google Gemini
  const apiKey = process.env.GOOGLE_API_KEY;
  
  const llm = new ChatGoogleGenerativeAI({
    model: 'gemini-2.0-flash',
    apiKey: apiKey,
    temperature: 0.7,
  });

  // Bind tools to the LLM
  const tools = [chartJsTool, ragTool];
  const llmWithTools = llm.bindTools(tools);

  /**
   * Agent node - decides which tools to call
   */
  async function callAgent(state) {
    console.log('\n[Delegating Agent] Analyzing user query...');
    
    const messages = state.messages || [];
    
    // Add system message if this is the first call
    const messagesWithSystem = messages.length === 1 && messages[0] instanceof HumanMessage
      ? [
          new SystemMessage(
            'You are a helpful assistant with access to two tools:\n' +
            '1. chartjs_tool: Use this when users ask to create, generate, make, or show charts, graphs, or visualizations.\n' +
            '2. rag_tool: Use this when users ask questions that require searching a knowledge base or retrieving information.\n' +
            '\n' +
            'Always use the appropriate tool(s) based on the user\'s request. ' +
            'For chart requests (e.g., "create a chart", "make a graph", "show visualization"), call chartjs_tool. ' +
            'For knowledge questions (e.g., "what is", "explain", "tell me about"), call rag_tool. ' +
            'You can call both tools if the request requires both charting and information retrieval.'
          ),
          ...messages
        ]
      : messages;
    
    const response = await llmWithTools.invoke(messagesWithSystem);
    
    return {
      ...state,
      messages: [...messages, response],
    };
  }

  /**
   * Tool execution node
   */
  const toolNode = new ToolNode(tools);

  /**
   * Determines whether to continue to tools or end
   */
  function shouldContinue(state) {
    const messages = state.messages || [];
    const lastMessage = messages[messages.length - 1];
    
    // If the LLM makes a tool call, continue to tools
    if (lastMessage.tool_calls && lastMessage.tool_calls.length > 0) {
      console.log(`[Delegating Agent] Calling ${lastMessage.tool_calls.length} tool(s)...`);
      return 'tools';
    }
    
    // Otherwise, end the workflow
    console.log('[Delegating Agent] Generating final response...');
    return 'end';
  }

  /**
   * Formats the final response
   */
  async function formatResponse(state) {
    const messages = state.messages || [];
    const lastMessage = messages[messages.length - 1];
    
    // Extract information from tool responses
    let chartConfig = null;
    let ragResponse = null;
    let answerText = '';
    let fileIds = [];
    let references = [];

    // Parse tool responses from messages
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      
      // Handle different message types
      let content = msg.content;
      if (Array.isArray(content)) {
        // If content is an array, extract text from it
        content = content.map(c => typeof c === 'string' ? c : c.text || '').join(' ');
      }
      
      if (content && typeof content === 'string') {
        // Check if this is a tool response
        if (msg.name === 'chartjs_tool') {
          try {
            chartConfig = JSON.parse(content);
          } catch (e) {
            chartConfig = content;
          }
        } else if (msg.name === 'rag_tool') {
          try {
            ragResponse = JSON.parse(content);
            if (ragResponse.answer) answerText = ragResponse.answer;
            if (ragResponse.fileIds) fileIds = ragResponse.fileIds;
            if (ragResponse.references) references = ragResponse.references;
          } catch (e) {
            answerText = content;
          }
        }
      }
    }

    // Get the final AI response text
    if (lastMessage && lastMessage.content) {
      let finalContent = lastMessage.content;
      if (Array.isArray(finalContent)) {
        finalContent = finalContent.map(c => typeof c === 'string' ? c : c.text || '').join(' ');
      }
      if (typeof finalContent === 'string' && finalContent.trim()) {
        answerText = finalContent || answerText;
      }
    }

    // If still no answer, provide a default
    if (!answerText || answerText.trim() === '') {
      answerText = 'I processed your query but could not generate a response.';
    }

    // Build the final response object
    const finalResponse = {
      answer: answerText,
      references: references.length > 0 ? references : undefined,
      fileIds: fileIds.length > 0 ? fileIds : undefined,
      chartConfig: chartConfig || undefined,
    };

    return {
      ...state,
      finalAnswer: finalResponse,
    };
  }

  // Build the graph
  const workflow = new StateGraph({
    channels: {
      messages: {
        value: (left, right) => (left || []).concat(right || []),
        default: () => [],
      },
      chartConfig: {
        value: (left, right) => right ?? left,
        default: () => null,
      },
      ragResponse: {
        value: (left, right) => right ?? left,
        default: () => null,
      },
      finalAnswer: {
        value: (left, right) => right ?? left,
        default: () => null,
      },
    },
  });

  // Add nodes
  workflow.addNode('agent', callAgent);
  workflow.addNode('tools', toolNode);
  workflow.addNode('format', formatResponse);

  // Set entry point
  workflow.setEntryPoint('agent');

  // Add conditional edges
  workflow.addConditionalEdges('agent', shouldContinue, {
    tools: 'tools',
    end: 'format',
  });

  // After tools, go back to agent
  workflow.addEdge('tools', 'agent');

  // After format, end
  workflow.addEdge('format', END);

  // Compile the graph
  const app = workflow.compile();

  return app;
}

/**
 * Process a user query through the delegating agent
 */
async function processQuery(query) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Processing Query: "${query}"`);
  console.log('='.repeat(60));

  const agent = createDelegatingAgent();
  
  const initialState = {
    messages: [new HumanMessage(query)],
  };

  try {
    const result = await agent.invoke(initialState);
    return result.finalAnswer || { answer: 'No response generated.' };
  } catch (error) {
    console.error('[Delegating Agent] Error:', error);
    return {
      answer: `Error processing query: ${error.message}`,
      error: error.message,
    };
  }
}

module.exports = { createDelegatingAgent, processQuery };
