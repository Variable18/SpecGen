# ChatBot API Reference

## Base URL
```
http://localhost:3000/api/chatbot
```

## Authentication
Currently no authentication required (recommended to add in production)

## Rate Limiting
Recommended: 100 requests per minute per IP

---

## POST /init

Initialize a chat session for a project.

### Request

**Method:** `POST`  
**Path:** `/api/chatbot/init`  
**Content-Type:** `application/json`

**Body Parameters:**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| owner     | string | Yes      | GitHub repository owner |
| repo      | string | Yes      | Repository name |
| branch    | string | Yes      | Git branch name |

**Example Request:**
```bash
curl -X POST http://localhost:3000/api/chatbot/init \
  -H "Content-Type: application/json" \
  -d '{
    "owner": "facebook",
    "repo": "react",
    "branch": "main"
  }'
```

### Response

**Status Code:** `200 OK` (Success) | `400 Bad Request` | `404 Not Found` | `500 Server Error`

**Success (200):**
```json
{
  "success": true,
  "sessionId": "507f1f77bcf86cd799439011",
  "message": "Chat session initialized. You can now ask questions about this project."
}
```

**Missing Fields (400):**
```json
{
  "error": "Missing required fields: owner, repo, branch"
}
```

**No Documentation (404):**
```json
{
  "error": "No generated documentation found for this project. Please generate docs first."
}
```

**Server Error (500):**
```json
{
  "error": "Failed to initialize chat session"
}
```

### Field Validation

- **owner**: 1-255 characters, alphanumeric + hyphens
- **repo**: 1-255 characters, alphanumeric + hyphens
- **branch**: 1-255 characters, alphanumeric + hyphens, slashes, dots

### Response Details

| Field     | Type   | Description |
|-----------|--------|-------------|
| success   | bool   | Operation success status |
| sessionId | string | MongoDB ObjectId for the chat session |
| message   | string | Confirmation message |

---

## POST /message

Send a message in an active chat session.

### Request

**Method:** `POST`  
**Path:** `/api/chatbot/message`  
**Content-Type:** `application/json`

**Body Parameters:**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| sessionId | string | Yes      | MongoDB ObjectId from /init endpoint |
| message   | string | Yes      | User question (1-5000 characters) |

**Example Request:**
```bash
curl -X POST http://localhost:3000/api/chatbot/message \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "507f1f77bcf86cd799439011",
    "message": "What is the system architecture?"
  }'
```

### Response

**Status Code:** `200 OK` (Success) | `400 Bad Request` | `404 Not Found` | `500 Server Error`

**Success (200):**
```json
{
  "success": true,
  "response": "Based on the project documentation, the system architecture consists of...",
  "historyLength": 4
}
```

**Invalid Session (404):**
```json
{
  "error": "Chat session not found"
}
```

**Missing Fields (400):**
```json
{
  "error": "Missing required fields: sessionId, message"
}
```

**Groq API Error (500):**
```json
{
  "error": "Failed to process chat message"
}
```

### Response Details

| Field        | Type   | Description |
|--------------|--------|-------------|
| success      | bool   | Operation success status |
| response     | string | AI-generated response |
| historyLength| number | Total messages in conversation (including new) |

### Message Processing

1. Message size validation (1-5000 chars)
2. Session retrieval from MongoDB
3. Context building from project docs
4. System prompt construction
5. Groq LLM API call (timeout: ~5 seconds)
6. Response storage in history
7. History limit enforcement (max 20 messages)

---

## GET /history

Retrieve conversation history for a session.

### Request

**Method:** `GET`  
**Path:** `/api/chatbot/history`  
**Query Parameters:**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| sessionId | string | Yes      | MongoDB ObjectId |

**Example Request:**
```bash
curl "http://localhost:3000/api/chatbot/history?sessionId=507f1f77bcf86cd799439011"
```

### Response

**Status Code:** `200 OK` | `400 Bad Request` | `404 Not Found` | `500 Server Error`

**Success (200):**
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
      "content": "What is React?",
      "timestamp": "2025-02-23T10:30:00.000Z"
    },
    {
      "role": "assistant",
      "content": "React is a JavaScript library...",
      "timestamp": "2025-02-23T10:30:15.000Z"
    }
  ],
  "createdAt": "2025-02-23T10:25:00.000Z",
  "updatedAt": "2025-02-23T10:30:15.000Z"
}
```

**Session Not Found (404):**
```json
{
  "error": "Chat session not found"
}
```

### Response Details

| Field              | Type               | Description |
|--------------------|-------------------|-------------|
| success            | bool              | Operation success status |
| sessionId          | string            | Session MongoDB ObjectId |
| owner              | string            | GitHub owner |
| repo               | string            | Repository name |
| branch             | string            | Git branch |
| conversationHistory| ChatMessage[]     | Array of messages |
| createdAt          | ISO 8601 datetime | Session creation time |
| updatedAt          | ISO 8601 datetime | Last update time |

**ChatMessage Object:**
```json
{
  "role": "user|assistant",
  "content": "Message text",
  "timestamp": "2025-02-23T10:30:00.000Z"
}
```

---

## GET /sessions

List all chat sessions for a project.

### Request

**Method:** `GET`  
**Path:** `/api/chatbot/sessions`  
**Query Parameters:**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| owner     | string | Yes      | GitHub owner |
| repo      | string | Yes      | Repository name |

**Example Request:**
```bash
curl "http://localhost:3000/api/chatbot/sessions?owner=facebook&repo=react"
```

### Response

**Status Code:** `200 OK` | `400 Bad Request` | `500 Server Error`

**Success (200):**
```json
{
  "success": true,
  "count": 2,
  "sessions": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "owner": "facebook",
      "repo": "react",
      "branch": "main",
      "createdAt": "2025-02-23T10:25:00.000Z",
      "updatedAt": "2025-02-23T10:35:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "owner": "facebook",
      "repo": "react",
      "branch": "dev",
      "createdAt": "2025-02-23T09:10:00.000Z",
      "updatedAt": "2025-02-23T09:20:00.000Z"
    }
  ]
}
```

**Missing Parameters (400):**
```json
{
  "error": "Missing required query parameters: owner, repo"
}
```

### Response Details

| Field    | Type              | Description |
|----------|------------------|-------------|
| success  | bool             | Operation success |
| count    | number           | Number of sessions |
| sessions | ChatSessionInfo[]| Array of session summaries |

**ChatSessionInfo Object:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "owner": "facebook",
  "repo": "react",
  "branch": "main",
  "createdAt": "ISO 8601 datetime",
  "updatedAt": "ISO 8601 datetime"
}
```

### Sorting

Results are sorted by `updatedAt` in descending order (most recent first).

---

## POST /clear

Clear conversation history for a session.

### Request

**Method:** `POST`  
**Path:** `/api/chatbot/clear`  
**Content-Type:** `application/json`

**Body Parameters:**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| sessionId | string | Yes      | MongoDB ObjectId |

**Example Request:**
```bash
curl -X POST http://localhost:3000/api/chatbot/clear \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "507f1f77bcf86cd799439011"}'
```

### Response

**Status Code:** `200 OK` | `400 Bad Request` | `404 Not Found` | `500 Server Error`

**Success (200):**
```json
{
  "success": true,
  "message": "Chat history cleared",
  "sessionId": "507f1f77bcf86cd799439011"
}
```

**Session Not Found (404):**
```json
{
  "error": "Chat session not found"
}
```

**Missing Parameter (400):**
```json
{
  "error": "Missing sessionId"
}
```

### Response Details

| Field     | Type   | Description |
|-----------|--------|-------------|
| success   | bool   | Operation success status |
| message   | string | Confirmation message |
| sessionId | string | Session that was cleared |

### Behavior

- Clears `conversationHistory` array completely
- Sets `updatedAt` to current timestamp
- Session remains in database
- Project context preserved

---

## Error Codes Reference

| Code | Meaning | Cause |
|------|---------|-------|
| 400  | Bad Request | Missing/invalid parameters |
| 404  | Not Found | Session or documentation not found |
| 500  | Server Error | Database, Groq API, or server error |

### Common Error Messages

| Message | Solution |
|---------|----------|
| "Missing required fields: ..." | Provide all required parameters |
| "Chat session not found" | Initialize with /init first |
| "No generated documentation found" | Generate docs via web UI first |
| "Failed to process chat message" | Check server logs, retry request |

---

## Request/Response Examples

### Full Conversation Flow

**1. Initialize:**
```bash
POST /init
{
  "owner": "facebook",
  "repo": "react",
  "branch": "main"
}
→ { "sessionId": "abc123" }
```

**2. Send Message:**
```bash
POST /message
{
  "sessionId": "abc123",
  "message": "What is React?"
}
→ { "response": "React is a JavaScript library...", "historyLength": 2 }
```

**3. Send Follow-up:**
```bash
POST /message
{
  "sessionId": "abc123",
  "message": "How does the virtual DOM work?"
}
→ { "response": "The virtual DOM is...", "historyLength": 4 }
```

**4. Get History:**
```bash
GET /history?sessionId=abc123
→ {
  "conversationHistory": [
    {"role": "user", "content": "What is React?", ...},
    {"role": "assistant", "content": "React is...", ...},
    ...
  ]
}
```

**5. Clear History:**
```bash
POST /clear
{
  "sessionId": "abc123"
}
→ { "success": true, "message": "Chat history cleared" }
```

---

## Performance Considerations

### Response Times
- **Init**: 500ms - 2s (includes doc fetch)
- **Message**: 1s - 5s (includes Groq call)
- **History**: 100ms
- **Sessions**: 200ms
- **Clear**: 100ms

### Limits
- Max message length: 5000 characters
- Max history per session: 20 messages
- Max context size: 3000 characters
- Groq timeout: ~5 seconds per request

### Best Practices
- Reuse sessionId for multiple messages
- Clear history periodically for very active sessions
- Cache /history results on client
- Implement request debouncing

---

## Security Considerations

### Input Validation
- All parameters trimmed and validated
- Message length enforced
- Special characters allowed in messages
- ParamPollution protection

### Data Protection
- Conversation stored in MongoDB
- No sensitive data in logs
- Error messages don't leak paths
- CORS headers validated

### Rate Limiting (Recommended)
```javascript
// Suggested limits
- 100 requests/minute per IP
- 10 simultaneous connections
- 1000 messages/day per sessionId
```

---

## Webhooks (Future)

Planned webhook support:
- Session created
- Message processed
- History cleared

---

## Versioning

Current API Version: **1.0.0**

No breaking changes planned for 1.x releases.

---

## Support

For issues or questions:
1. Check error messages
2. Review examples in EXAMPLES.md
3. Check server logs
4. Verify MongoDB connection
5. Confirm Groq API key is set

---

**Last Updated**: February 23, 2025  
**API Version**: 1.0.0  
**Status**: Stable
