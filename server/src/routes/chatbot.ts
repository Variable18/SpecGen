import { Router } from "express";
import {
  initializeChatSession,
  sendChatMessage,
  getChatHistory,
  listChatSessions,
  clearChatHistory,
} from "../controllers/chatbotController";

const router = Router();

// POST /api/chatbot/init - Initialize a new chat session for a project
router.post("/init", initializeChatSession);

// POST /api/chatbot/message - Send a message in an active session
router.post("/message", sendChatMessage);

// GET /api/chatbot/history - Retrieve chat history for a session
router.get("/history", getChatHistory);

// GET /api/chatbot/sessions - List all chat sessions for a project
router.get("/sessions", listChatSessions);

// POST /api/chatbot/clear - Clear conversation history
router.post("/clear", clearChatHistory);

export default router;
