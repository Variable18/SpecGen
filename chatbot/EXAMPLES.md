# ChatBot Usage Examples

## Table of Contents
1. [Frontend Usage](#frontend-usage)
2. [API Usage](#api-usage)
3. [Example Question Types](#example-question-types)
4. [Workflow Examples](#workflow-examples)
5. [Error Handling Examples](#error-handling-examples)

---

## Frontend Usage

### Starting a Chat Session

1. **Navigate to ChatBot Page**
   ```
   http://localhost:5173/chatbot
   ```

2. **Fill in Project Details**
   ```
   Owner: facebook
   Repo: react
   Branch: main
   ```

3. **Click "Start Chat Session"**
   - System fetches documentation
   - Creates chat session
   - Shows chat interface

4. **Start Asking Questions**
   ```
   "What are the main components of React?"
   "How does the virtual DOM work?"
   "What's the testing strategy?"
   ```

### Chat Interface Features

**Message Input:**
- Type your question
- Press Enter or click Send
- Submit disabled while loading

**Message Display:**
- User messages: Blue, right-aligned
- Bot messages: Gray, left-aligned
- Timestamps: Shown for each message
- Auto-scroll to latest message

**Controls:**
- **New Chat**: Start fresh conversation for same project
- **Clear History**: Remove all messages
- **Close**: Return to project selection

---

## API Usage

### 1. Initialize Chat Session

**JavaScript/Fetch:**
```javascript
const response = await fetch('/api/chatbot/init', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    owner: 'facebook',
    repo: 'react',
    branch: 'main'
  })
});

const data = await response.json();
console.log('Session ID:', data.sessionId);
// Output: 507f1f77bcf86cd799439011
```

**cURL:**
```bash
curl -X POST http://localhost:3000/api/chatbot/init \
  -H "Content-Type: application/json" \
  -d '{
    "owner": "facebook",
    "repo": "react", 
    "branch": "main"
  }'
```

**Success Response:**
```json
{
  "success": true,
  "sessionId": "507f1f77bcf86cd799439011",
  "message": "Chat session initialized. You can now ask questions about this project."
}
```

**Error Response:**
```json
{
  "error": "No generated documentation found for this project. Please generate docs first."
}
```

### 2. Send Chat Message

**JavaScript/Fetch:**
```javascript
const response = await fetch('/api/chatbot/message', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    sessionId: '507f1f77bcf86cd799439011',
    message: 'What are the main requirements of this project?'
  })
});

const data = await response.json();
console.log('Assistant:', data.response);
```

**cURL:**
```bash
curl -X POST http://localhost:3000/api/chatbot/message \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "507f1f77bcf86cd799439011",
    "message": "Explain the system architecture"
  }'
```

**Success Response:**
```json
{
  "success": true,
  "response": "Based on the project documentation, the system architecture consists of...",
  "historyLength": 2
}
```

### 3. Get Chat History

**JavaScript/Fetch:**
```javascript
const sessionId = '507f1f77bcf86cd799439011';
const response = await fetch(
  `/api/chatbot/history?sessionId=${sessionId}`
);

const data = await response.json();
console.log('Conversation:', data.conversationHistory);
```

**cURL:**
```bash
curl "http://localhost:3000/api/chatbot/history?sessionId=507f1f77bcf86cd799439011"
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
      "timestamp": "2025-02-23T10:30:00.000Z"
    },
    {
      "role": "assistant",
      "content": "Based on the documentation, the main requirements are...",
      "timestamp": "2025-02-23T10:30:15.000Z"
    }
  ],
  "createdAt": "2025-02-23T10:25:00.000Z",
  "updatedAt": "2025-02-23T10:30:15.000Z"
}
```

### 4. List Chat Sessions

**JavaScript/Fetch:**
```javascript
const response = await fetch(
  '/api/chatbot/sessions?owner=facebook&repo=react'
);

const data = await response.json();
console.log('Sessions:', data.sessions);
```

**cURL:**
```bash
curl "http://localhost:3000/api/chatbot/sessions?owner=facebook&repo=react"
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
      "createdAt": "2025-02-23T10:25:00.000Z",
      "updatedAt": "2025-02-23T10:31:30.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "owner": "facebook",
      "repo": "react",
      "branch": "dev",
      "createdAt": "2025-02-23T09:10:00.000Z",
      "updatedAt": "2025-02-23T09:15:30.000Z"
    }
  ]
}
```

### 5. Clear History

**JavaScript/Fetch:**
```javascript
const response = await fetch('/api/chatbot/clear', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    sessionId: '507f1f77bcf86cd799439011'
  })
});

const data = await response.json();
console.log('Cleared:', data.success);
```

**cURL:**
```bash
curl -X POST http://localhost:3000/api/chatbot/clear \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "507f1f77bcf86cd799439011"}'
```

**Response:**
```json
{
  "success": true,
  "message": "Chat history cleared",
  "sessionId": "507f1f77bcf86cd799439011"
}
```

---

## Example Question Types

### Architecture Questions

**Q:** "What is the overall system architecture?"  
**Expected Answer:** Description of HLD, major components, and their interactions

**Q:** "What are the main components of this system?"  
**Expected Answer:** List of key components from architecture docs

**Q:** "How do the frontend and backend communicate?"  
**Expected Answer:** API details and communication patterns

### Requirements Questions

**Q:** "What are the main requirements for this project?"  
**Expected Answer:** Summary of SRS document requirements

**Q:** "What are the key features?"  
**Expected Answer:** List of main features from documentation

**Q:** "Who are the target users?"  
**Expected Answer:** User types from requirements document

### Design Questions

**Q:** "Describe the database schema"  
**Expected Answer:** Database tables, relationships, and indexing strategy

**Q:** "What design patterns are used?"  
**Expected Answer:** Patterns referenced in design documentation

**Q:** "How is data flow handled?"  
**Expected Answer:** Data flow from design document

### Testing Questions

**Q:** "What is the testing strategy?"  
**Expected Answer:** Test plan from documentation

**Q:** "How is quality assured?"  
**Expected Answer:** QA processes from test plan

**Q:** "What test scenarios are covered?"  
**Expected Answer:** Test cases from documentation

### Deployment Questions

**Q:** "How is this project deployed?"  
**Expected Answer:** Deployment steps and process

**Q:** "What are the deployment requirements?"  
**Expected Answer:** Infrastructure and dependencies

**Q:** "What is the production setup?"  
**Expected Answer:** Production configuration details

---

## Workflow Examples

### Example 1: Understanding a New Project

```
User: Select project (facebook/react/main)
Bot: Session initialized with documentation

User: "Give me a high-level overview of React"
Bot: [Provides HLD summary from documentation]

User: "What are the main entry points?"
Bot: [Describes system entry points from design docs]

User: "How should I contribute?"
Bot: [References contribution guidelines from docs]

User: "What's the testing approach?"
Bot: [Explains test strategy from test plan]
```

### Example 2: Onboarding New Developer

```
User: Initialize session for team project
Bot: Documentation loaded

User: "What technologies are used?"
Bot: [Lists tech stack from requirements]

User: "What's the folder structure?"
Bot: [Describes project structure from docs]

User: "How do I set up the development environment?"
Bot: [References deployment guide]

User: "What are the coding standards?"
Bot: [Points to design document standards]

User: "Clear history"
Bot: Chat cleared, ready for next developer
```

### Example 3: Architecture Discussion

```
User: session (netflix/app/master)
Bot: Ready

User: "Compare frontend and backend responsibilities"
Bot: [Details from HLD]

User: "What databases are involved?"
Bot: [Database schema overview]

User: "How is caching implemented?"
Bot: [References cache strategy in design]

User: "What about scalability?"
Bot: [Discusses scalability from deployment guide]

User: "New Chat"
Bot: Fresh conversation started
```

---

## Error Handling Examples

### Missing Documentation

**Request:**
```json
{
  "owner": "unknown",
  "repo": "nonexistent",
  "branch": "main"
}
```

**Response:**
```json
{
  "error": "No generated documentation found for this project. Please generate docs first."
}
```

**What To Do:** Generate documentation via the Documentation page first

### Invalid Session

**Request:**
```json
{
  "sessionId": "invalid_id_123",
  "message": "Tell me about this project"
}
```

**Response:**
```json
{
  "error": "Chat session not found"
}
```

**What To Do:** Initialize a new session with correct project details

### Missing Parameters

**Request (missing sessionId):**
```json
{
  "message": "What's the architecture?"
}
```

**Response:**
```json
{
  "error": "Missing required fields: sessionId, message"
}
```

**What To Do:** Provide all required fields

### API Timeout

**Symptom:** Request takes >5 seconds

**Likely Cause:** Groq API busy or slow network

**Solution:** 
- Retry the request
- Check Groq service status
- Ask shorter, more specific questions

### Database Connection Error

**Response:**
```json
{
  "error": "Failed to process chat message"
}
```

**Logs Show:** MongoDB connection error

**Solution:**
- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Restart backend server

---

## Complete Workflow Example

### Step 1: Initialize Session

```javascript
// Frontend code
const session = await chatbotService.initSession({
  owner: 'typescript-eslint',
  repo: 'typescript-eslint',
  branch: 'main'
});
// Returns: { success: true, sessionId: '...' }
```

### Step 2: Ask First Question

```javascript
const response = await chatbotService.sendMessage({
  sessionId: session.sessionId,
  message: 'What is the purpose of this project?'
});
// Response explains tseslint purpose from docs
```

### Step 3: Follow-up Questions

```javascript
// Question 2
const response2 = await chatbotService.sendMessage({
  sessionId: session.sessionId,
  message: 'What languages does it support?'
});

// Question 3  
const response3 = await chatbotService.sendMessage({
  sessionId: session.sessionId,
  message: 'How is it integrated with ESLint?'
});
```

### Step 4: Export or Continue

```javascript
// Get full history
const history = await chatbotService.getHistory(session.sessionId);
// History: [Q1, A1, Q2, A2, Q3, A3]

// Or clear and start fresh
await chatbotService.clearHistory({ sessionId: session.sessionId });
```

---

## Best Practices

### ✅ Good Question Examples
- "What are the system requirements?"
- "How is authentication implemented?"
- "What databases are used and why?"
- "Describe the deployment process"
- "What are the main testing scenarios?"

### ❌ Avoid
- Generic questions unrelated to project
- Questions about codebases outside project
- Questions requiring real-time information
- Very long, multi-part questions

### 📝 Tips
- Ask one question at a time
- Provide context in follow-ups
- Reference documentation sections
- Use specific terminology
- Be clear and concise

---

**Last Updated**: February 23, 2025  
**Examples Version**: 1.0.0
