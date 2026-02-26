# ChatBot Implementation Details

## Overview

This document provides technical implementation details for the SpecGen ChatBot feature.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     React Frontend (Port 5173)                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────┐  ┌──────────────────┐  ┌──────────────┐   │
│  │ ChatBot Page    │  │ chatbotService   │  │ Chat Input   │   │
│  │ (React Component) │  │ (API Client)     │  │ & Messages   │   │
│  └────────┬────────┘  └────────┬─────────┘  └──────────────┘   │
│           │                    │                                │
│           └────────────────────┴────────────────────────────────┘
│                         ↓ HTTP Fetch
├─────────────────────────────────────────────────────────────────┤
│               Express API (Port 3000)                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ ChatBot Routes (/api/chatbot/init, /message, /history)  │   │
│  └────────────────────────┬─────────────────────────────────┘   │
│                           ↓                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ ChatBot Controller                                       │   │
│  │ - initializeChatSession()                                │   │
│  │ - sendChatMessage()                                      │   │
│  │ - getChatHistory()                                       │   │
│  │ - listChatSessions()                                     │   │
│  │ - clearChatHistory()                                     │   │
│  └────────────┬─────────────────────────────┬───────────────┘   │
│               │                             │                   │
│      ┌────────▼──────────┐      ┌──────────▼──────────┐        │
│      │ GeneratedDocument │      │ Groq LLM API        │        │
│      │ (MongoDB)         │      │ (Cloud Based)       │        │
│      └───────────────────┘      └─────────────────────┘        │
│               │                                                 │
│      ┌────────▼──────────┐                                      │
│      │ ChatSession       │                                      │
│      │ (MongoDB)         │                                      │
│      └───────────────────┘                                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### Backend Components

#### 1. ChatBot Model (`server/src/models/ChatBot.ts`)

**ChatSession Document:**
```typescript
interface ChatSessionDoc {
  owner: string                    // GitHub owner
  repo: string                     // Repository name  
  branch: string                   // Git branch
  conversationHistory: ChatMessage[] // Message array
  projectContext: ProjectContext   // Docs & diagrams
  createdAt: Date                  // Creation timestamp
  updatedAt: Date                  // Last update
}
```

**ChatMessage:**
```typescript
interface ChatMessage {
  role: 'user' | 'assistant'       // Message sender
  content: string                  // Message text
  timestamp: Date                  // When sent
}
```

#### 2. ChatBot Controller (`server/src/controllers/chatbotController.ts`)

**Key Functions:**

1. **initializeChatSession()**
   - Validates input parameters
   - Fetches GeneratedDocument from MongoDB
   - Creates new ChatSession with context
   - Returns sessionId and success status

2. **sendChatMessage()**
   - Retrieves existing ChatSession
   - Builds system prompt with project context
   - Calls Groq LLM API
   - Stores user message and AI response in history
   - Returns assistant response

3. **getChatHistory()**
   - Fetches ChatSession by ID
   - Returns full conversation history
   - Includes metadata (owner, repo, branch)

4. **listChatSessions()**
   - Queries ChatSessions for specific project
   - Returns list without conversation details
   - Ordered by most recent first

5. **clearChatHistory()**
   - Clears conversationHistory array
   - Updates updatedAt timestamp
   - Returns success confirmation

#### 3. ChatBot Routes (`server/src/routes/chatbot.ts`)

Defines 5 endpoints:
```
POST   /api/chatbot/init      - Initialize session
POST   /api/chatbot/message   - Send message
GET    /api/chatbot/history   - Get history
GET    /api/chatbot/sessions  - List sessions
POST   /api/chatbot/clear     - Clear history
```

### Frontend Components

#### 1. ChatBot Page (`client/src/pages/ChatBot.tsx`)

**Features:**
- Dual-mode UI (initialization form + chat interface)
- Real-time message display with timestamps
- Loading states and error handling
- Message auto-scroll
- Conversation management

**State Management:**
```typescript
{
  owner, repo, branch          // Project info
  currentSession               // Active session
  inputMessage, isLoading      // Message input state
  error, success              // User feedback
}
```

#### 2. ChatBot Service (`client/src/services/chatbotService.ts`)

**Methods:**
- `initSession(payload)` - Initialize new session
- `sendMessage(payload)` - Send chat message
- `getHistory(sessionId)` - Fetch conversation
- `listSessions(owner, repo)` - List all sessions
- `clearHistory(payload)` - Clear chat history

### Integration Points

#### 1. App Routing (`client/src/App.tsx`)
```typescript
<Route path="/chatbot" element={<ChatBot />} />
```

#### 2. Navigation (`client/src/components/layout/Header.tsx`)
- Desktop nav: ChatBot link
- Mobile nav: ChatBot link with cyan highlight

#### 3. Server Routes (`server/src/server.ts`)
```typescript
app.use("/api/chatbot", chatbotRouter);
```

## Data Flow

### Initialization Flow

```
User Submits Form
↓
chatbotService.initSession({owner, repo, branch})
↓
POST /api/chatbot/init
↓
Controller: Fetch GeneratedDocument
↓
Create ChatSession with Context
↓
Save to MongoDB
↓
Return sessionId
↓
UI Updates to Chat Mode
```

### Message Flow

```
User Types & Sends
↓
chatbotService.sendMessage({sessionId, message})
↓
POST /api/chatbot/message
↓
Controller: Retrieve ChatSession
↓
Build System Prompt with Context
↓
Call Groq LLM API
↓
Store User Message, AI Response
↓
Return Response Text
↓
UI Displays in Chat
```

## Context Building Algorithm

```typescript
function buildContextString(projectContext, maxLength = 3000) {
  let context = "";
  
  // Add documentation in priority order
  if (requirements) context += "## REQUIREMENTS\n" + requirements
  if (design) context += "## DESIGN\n" + design
  if (hld) context += "## HIGH LEVEL DESIGN\n" + hld
  if (lld) context += "## LOW LEVEL DESIGN\n" + lld
  if (databaseSchema) context += "## DATABASE SCHEMA\n" + databaseSchema
  if (testPlan) context += "## TEST PLAN\n" + testPlan
  if (deployment) context += "## DEPLOYMENT\n" + deployment
  
  // Truncate to fit within token limits
  if (context.length > maxLength) {
    context = context.substring(0, maxLength) + "\n...[truncated]"
  }
  
  return context;
}
```

## System Prompt Template

```
You are an expert software architect and technical consultant helping 
developers understand a specific project.

You have been provided with comprehensive project documentation including 
requirements, system design, architecture diagrams, test plans, and 
deployment guides.

[FULL PROJECT CONTEXT HERE]

Guidelines:
1. Answer based ONLY on the provided project documentation
2. Be concise but comprehensive
3. Use technical terminology appropriately
4. If discussing architecture, refer to HLD and LLD
5. For implementation questions, reference the design doc
6. For testing guidance, reference the test plan
7. For deployment information, reference the deployment guide
```

## Error Handling Strategy

### Frontend Error Handling
```typescript
try {
  // API call
} catch (err) {
  const errorMsg = err instanceof Error 
    ? err.message 
    : 'Failed to [operation]';
  setError(errorMsg);
  // Display error in UI
}
```

### Backend Error Handling
```typescript
- 400: Missing/invalid required fields
- 404: Session or document not found
- 500: Server errors (Groq API, MongoDB)
- All errors include descriptive messages
```

## Database Optimization

### Indexes
```javascript
// On owner, repo, branch for fast lookups
ChatSessionSchema.index({ owner: 1, repo: 1, branch: 1 });

// On createdAt for sorting
ChatSessionSchema.index({ createdAt: -1 });
```

### Storage Management
- Conversation history limited to 20 messages
- Older messages removed to manage storage
- Context truncated to ~3000 characters

## API Limits & Considerations

### Groq LLM
- Model: `llama-3.3-70b-versatile`
- Temperature: 0.7 (balanced creativity & accuracy)
- Max tokens: 1500 (per response)
- Rate limits: Based on Groq tier

### Context Size
- Max 3000 characters of documentation
- Fits within token limits with user message
- Ensures fast response times

## Performance Metrics

### Expected Response Times
- Session Init: 500ms (fetch + create)
- Message Send: 1-3s (includes Groq call)
- History Fetch: 100ms (database query)
- Session List: 200ms (database query)

### Database Metrics
- ChatSession document: ~10-20KB average
- Collection growth: ~100KB per 10 sessions
- Query performance: <100ms with indexes

## Security Measures

### Input Validation
- All inputs validated before use
- Owner/repo/branch sanitized
- Message content validated

### Data Protection
- No credentials in frontend
- CORS enabled for API
- Error messages don't expose paths
- Request validation on all endpoints

## Testing Strategy

### Unit Tests (Recommended)
- Controller functions with mock Groq
- Service functions with mock fetch
- Data validation functions

### Integration Tests
- Full message flow
- Session creation & retrieval
- Error scenarios

### E2E Tests
- Complete chat workflow
- Multiple sessions
- Error handling

## Deployment Checklist

- [ ] MongoDB connection configured
- [ ] Groq API key set in environment
- [ ] Routes registered in server.ts
- [ ] ChatBot route added to React
- [ ] Frontend service created
- [ ] Header navigation updated
- [ ] Database indexes created
- [ ] Error handling tested
- [ ] CORS configured properly
- [ ] Rate limiting configured

## Monitoring & Logging

**Recommended Logging:**
- Session creation events
- API response times
- Error occurrences
- User engagement metrics

**Monitoring Points:**
- Groq API availability
- MongoDB connectivity
- Request/response latency
- Error rates

---

**Last Updated**: February 23, 2025  
**Version**: 1.0.0
