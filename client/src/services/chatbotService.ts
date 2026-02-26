// API service for chatbot interactions

interface InitSessionPayload {
  owner: string;
  repo: string;
  branch: string;
}

interface MessagePayload {
  sessionId: string;
  message: string;
}

interface ClearHistoryPayload {
  sessionId: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ChatSession {
  _id: string;
  owner: string;
  repo: string;
  branch: string;
  conversationHistory: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export const chatbotService = {
  // Initialize a chat session for a project
  async initSession(payload: InitSessionPayload) {
    const response = await fetch('/api/chatbot/init', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to initialize chat session');
    }

    return response.json();
  },

  // Send a message to the chatbot
  async sendMessage(payload: MessagePayload) {
    const response = await fetch('/api/chatbot/message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to send message');
    }

    return response.json();
  },

  // Get chat history for a session
  async getHistory(sessionId: string) {
    const response = await fetch(`/api/chatbot/history?sessionId=${sessionId}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to retrieve chat history');
    }

    return response.json();
  },

  // List all chat sessions for a project
  async listSessions(owner: string, repo: string) {
    const response = await fetch(
      `/api/chatbot/sessions?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to list chat sessions');
    }

    return response.json();
  },

  // Clear chat history
  async clearHistory(payload: ClearHistoryPayload) {
    const response = await fetch('/api/chatbot/clear', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to clear chat history');
    }

    return response.json();
  },
};
