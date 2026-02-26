# SpecGen ChatBot

## Overview

The ChatBot is an intelligent Q&A system that allows users to ask questions about their project's generated documentation. It uses **Retrieval-Augmented Generation (RAG)** combined with the Groq LLM to provide context-aware answers based on project requirements, design documents, test plans, and deployment guides.

## Features

✅ **Project-Specific Q&A** - Ask questions about any generated project  
✅ **Multi-Session Support** - Maintain separate conversations for different projects  
✅ **Conversation History** - Store and retrieve full conversation threads  
✅ **Context-Aware Answers** - Responses based on actual project documentation  
✅ **Easy Integration** - Works seamlessly with existing SpecGen documentation  

## Architecture

### Backend Stack

- **Framework**: Express.js + TypeScript
- **AI Model**: Groq LLM (llama-3.3-70b-versatile)
- **Database**: MongoDB with Mongoose
- **Approach**: RAG (Retrieval-Augmented Generation)

### Frontend Stack

- **Framework**: React + TypeScript
- **UI Components**: Custom Tailwind CSS + Lucide Icons
- **State Management**: React Hooks
- **API Communication**: Fetch API

## How It Works

### 1. Session Initialization

When a user starts a chat for a project:

```
User Input (owner, repo, branch)
         ↓
Fetch Generated Docs from MongoDB
         ↓
Create ChatSession with Project Context
         ↓
Ready for Questions
```

### 2. Message Processing

When a user sends a message:

```
User Question
         ↓
Build System Prompt with Project Context
         ↓
Send to Groq LLM
         ↓
Receive Contextual Answer
         ↓
Store in Conversation History
         ↓
Display to User
```

### 3. Context Building

The system builds context from available documentation:

- **Requirements**: SRS document
- **Design**: System design and architecture
- **HLD/LLD**: High-level and low-level designs  
- **Database Schema**: Database structure
- **Test Plan**: Testing strategy
- **Deployment**: Deployment guides
- **Sequence Diagrams**: System flow diagrams

## API Endpoints

### 1. Initialize Chat Session
```http
POST /api/chatbot/init
Content-Type: application/json

{
  "owner": "facebook",
  "repo": "react",
  "branch": "main"
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "507f1f77bcf86cd799439011",
  "message": "Chat session initialized..."
}
```

### 2. Send Chat Message
```http
POST /api/chatbot/message
Content-Type: application/json

{
  "sessionId": "507f1f77bcf86cd799439011",
  "message": "What are the main requirements of this project?"
}
```

**Response:**
```json
{
  "success": true,
  "response": "Based on the documentation, the main requirements are...",
  "historyLength": 2
}
```

### 3. Get Conversation History
```http
GET /api/chatbot/history?sessionId=507f1f77bcf86cd799439011
```

**Response:**
```json
{
  "success": true,
  "sessionId": "507f1f77bcf86cd799439011",
  "owner": "facebook",
  "repo": "react",
  "branch": "main",
  "conversationHistory": [
    {
      "role": "user",
      "content": "What are the main requirements?",
      "timestamp": "2025-02-23T10:30:00Z"
    },
    {
      "role": "assistant",
      "content": "Based on the documentation...",
      "timestamp": "2025-02-23T10:30:15Z"
    }
  ],
  "createdAt": "2025-02-23T10:25:00Z",
  "updatedAt": "2025-02-23T10:30:15Z"
}
```

### 4. List Chat Sessions
```http
GET /api/chatbot/sessions?owner=facebook&repo=react
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "sessions": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "owner": "facebook",
      "repo": "react",
      "branch": "main",
      "createdAt": "2025-02-23T10:25:00Z",
      "updatedAt": "2025-02-23T10:30:15Z"
    }
  ]
}
```

### 5. Clear Conversation History
```http
POST /api/chatbot/clear
Content-Type: application/json

{
  "sessionId": "507f1f77bcf86cd799439011"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Chat history cleared",
  "sessionId": "507f1f77bcf86cd799439011"
}
```

## Database Schema

### ChatSession Collection

```typescript
{
  _id: ObjectId,
  owner: String,              // GitHub repo owner
  repo: String,               // Repository name
  branch: String,             // Git branch
  conversationHistory: [
    {
      role: 'user' | 'assistant',
      content: String,
      timestamp: Date
    }
  ],
  projectContext: {
    requirements?: String,    // SRS document
    design?: String,          // Design document
    testPlan?: String,        // Test plan
    deployment?: String,      // Deployment guide
    hld?: String,             // High-level design
    lld?: String,             // Low-level design
    databaseSchema?: String,  // Database schema
    sequenceDiagram?: String  // Sequence diagram
  },
  createdAt: Date,
  updatedAt: Date
}
```

## Frontend Components

### Pages
- **ChatBot** (`/chatbot`) - Main chat interface with session management

### Services
- **chatbotService** - API client for all chatbot operations

### Features
- Project selection form
- Real-time message display
- Typing indicators
- Error handling
- Conversation history management
- Clear history functionality

## File Structure

```
server/
├── src/
│   ├── controllers/
│   │   └── chatbotController.ts      # Chat logic & Groq integration
│   ├── routes/
│   │   └── chatbot.ts                # Chat API endpoints
│   └── models/
│       └── ChatBot.ts                # ChatSession schema

client/
├── src/
│   ├── pages/
│   │   └── ChatBot.tsx               # Chat interface page
│   └── services/
│       └── chatbotService.ts         # API client

chatbot/
├── README.md                          # This file
├── IMPLEMENTATION.md                  # Technical details
├── API_REFERENCE.md                   # Complete API docs
└── EXAMPLES.md                        # Usage examples
```

## Usage Examples

### Starting a Chat Session

1. Navigate to `/chatbot` in the application
2. Enter repository information:
   - **Owner**: The GitHub repository owner (e.g., "facebook")
   - **Repo**: The repository name (e.g., "react")
   - **Branch**: The branch to analyze (e.g., "main")
3. Click "Start Chat Session"

### Asking Questions

Once a session is initialized, ask questions such as:

- "What are the main requirements of this project?"
- "Describe the system architecture"
- "What databases are used in this project?"
- "What are the deployment steps?"
- "What is the testing strategy?"
- "Can you explain the high-level design?"
- "How do the different components interact?"

### Question Types

The chatbot can answer questions about:

1. **Requirements** - Project goals, features, user stories
2. **Architecture** - System design, components, interactions
3. **Technology Stack** - Languages, frameworks, libraries
4. **Database Design** - Schema, relationships, indexing
5. **Testing** - Test strategies, coverage, scenarios
6. **Deployment** - Setup, configuration, production considerations
7. **Design Patterns** - Code organization, best practices

## System Prompt Strategy

The chatbot uses a carefully crafted system prompt that:

1. Establishes the AI as a software architect expert
2. Provides full project context from generated documentation
3. Instructs the AI to cite relevant sections
4. Sets guidelines for technical accuracy
5. Ensures answers stay within project scope

## Error Handling

The system handles:

- ✓ Missing project documentation (returns helpful error)
- ✓ Invalid session IDs (returns 404)
- ✓ Groq API failures (returns 500 with error message)
- ✓ Database connectivity issues (returns 500)
- ✓ Invalid user input (returns 400 with validation message)

## Performance Considerations

### Optimization Strategies

1. **Conversation History Limit** - Keeps last 20 messages to manage storage
2. **Context Truncation** - Limits context to ~3000 chars to fit API limits
3. **Async Processing** - Non-blocking API calls
4. **Indexing** - MongoDB indexes on owner/repo/branch for fast lookups
5. **Caching** - Session data cached in memory during conversation

### Response Times

- Session initialization: ~500ms (includes doc retrieval)
- Chat response: ~1-3 seconds (depends on Groq API)
- History retrieval: ~100ms

## Future Enhancements

- 🔄 **Vector Embeddings** - Use embeddings for semantic search
- 📊 **Document Summarization** - Auto-summarize long docs
- 🔍 **Code Analysis** - Direct code snippet referencing
- 💾 **Session Export** - Export conversations as PDF/Markdown
- 🤖 **Fine-tuning** - Custom model training on project docs
- 🌍 **Multi-language** - Support for multiple languages
- 📱 **Mobile Optimization** - Better mobile chat experience
- 🔐 **Authentication** - User auth and session management

## Security Considerations

- ✓ Input validation on all endpoints
- ✓ Error messages don't expose sensitive info
- ✓ No credentials stored in frontend
- ✓ CORS protection via Express
- ✓ Rate limiting recommended for production

## Development Notes

### Adding New Context Types

To add new documentation types to the context:

1. Update `ChatSessionDoc` interface in `ChatBot.ts`
2. Add field to `projectContext` in schema
3. Update `buildContextString()` in controller
4. Test with sample projects

### Testing the Chatbot

```bash
# Start backend
cd server && npm run dev

# Start frontend
cd client && npm run dev

# Open chatbot at http://localhost:5173/chatbot
```

## Troubleshooting

### Issue: "No generated documentation found"
**Solution**: Generate documentation for the project first via the Documentation page

### Issue: ChatBot returns vague answers
**Solution**: The model is constrained to project docs. Ensure docs were generated with all required sections

### Issue: Session not found
**Solution**: Initialize a new session or check the Owner/Repo/Branch are exact matches

### Issue: API timeouts
**Solution**: Check Groq API status and ensure GROQ_API_KEY is configured

## Contributing

To contribute to the ChatBot feature:

1. Keep all existing code untouched
2. Add new features in the existing files only
3. Update this documentation
4. Test thoroughly before submitting

## License

Same as SpecGen project license.

---

**Created**: February 23, 2025  
**Version**: 1.0.0  
**Status**: Production Ready
