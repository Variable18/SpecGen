/**
 * ChatBot Page
 * Interactive Q&A interface for generated project documentation
 */

import { useState, useEffect, useRef } from 'react';
import { Send, Loader, AlertCircle, MessageSquare, Trash2 } from 'lucide-react';
import { chatbotService } from '../services/chatbotService';
import type { ChatMessage } from '../services/chatbotService';

interface ProjectSession {
  sessionId: string;
  owner: string;
  repo: string;
  branch: string;
  messages: ChatMessage[];
  initialized: boolean;
}

export function ChatBot() {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Form states
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [branch, setBranch] = useState('main');
  const [showInitForm, setShowInitForm] = useState(true);
  
  // Chat states
  const [currentSession, setCurrentSession] = useState<ProjectSession | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentSession?.messages]);

  // Load chat history when session is initialized
  useEffect(() => {
    if (currentSession?.sessionId && currentSession.initialized) {
      loadChatHistory();
    }
  }, [currentSession?.sessionId, currentSession?.initialized]);

  const loadChatHistory = async () => {
    if (!currentSession?.sessionId) return;

    try {
      const data = await chatbotService.getHistory(currentSession.sessionId);
      setCurrentSession((prev) =>
        prev
          ? { ...prev, messages: data.conversationHistory }
          : null
      );
    } catch (err) {
      console.error('Error loading chat history:', err);
    }
  };

  const handleInitializeSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      if (!owner.trim() || !repo.trim() || !branch.trim()) {
        setError('Please fill in all fields');
        setIsLoading(false);
        return;
      }

      const result = await chatbotService.initSession({
        owner: owner.trim(),
        repo: repo.trim(),
        branch: branch.trim(),
      });

      setCurrentSession({
        sessionId: result.sessionId,
        owner: owner.trim(),
        repo: repo.trim(),
        branch: branch.trim(),
        messages: [],
        initialized: true,
      });

      setSuccess(result.message);
      setShowInitForm(false);
      
      // Clear form
      setOwner('');
      setRepo('');
      setBranch('main');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to initialize session';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputMessage.trim() || !currentSession?.sessionId) {
      return;
    }

    const userMessage = inputMessage;
    setInputMessage('');
    setError('');

    // Add user message to UI optimistically
    const newMessage: ChatMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString(),
    };

    setCurrentSession((prev) =>
      prev
        ? { ...prev, messages: [...prev.messages, newMessage] }
        : null
    );

    setIsLoading(true);

    try {
      const response = await chatbotService.sendMessage({
        sessionId: currentSession.sessionId,
        message: userMessage,
      });

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response.response,
        timestamp: new Date().toISOString(),
      };

      setCurrentSession((prev) =>
        prev
          ? { ...prev, messages: [...prev.messages, assistantMessage] }
          : null
      );
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to get response';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!currentSession?.sessionId) return;

    const confirmed = confirm(
      'Are you sure you want to clear the conversation history? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      await chatbotService.clearHistory({
        sessionId: currentSession.sessionId,
      });

      setCurrentSession((prev) =>
        prev ? { ...prev, messages: [] } : null
      );

      setSuccess('Conversation history cleared');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to clear history';
      setError(errorMsg);
    }
  };

  const handleStartNew = () => {
    setCurrentSession(null);
    setShowInitForm(true);
    setError('');
    setSuccess('');
    setInputMessage('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 text-white p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <MessageSquare className="w-8 h-8 text-blue-400" />
            <h1 className="text-4xl font-bold">Project Q&A ChatBot</h1>
          </div>
          <p className="text-gray-400 text-lg">
            Ask questions about your project's documentation, architecture, and design
          </p>
        </div>

        {/* Main Content */}
        <div className="grid gap-6">
          {showInitForm && !currentSession ? (
            // Initialization Form
            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-blue-900/20 via-black to-blue-900/10 p-8 backdrop-blur-sm">
              <h2 className="text-2xl font-bold mb-6">Select a Project</h2>
              <form onSubmit={handleInitializeSession} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Repository Owner
                  </label>
                  <input
                    type="text"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    placeholder="e.g., facebook, microsoft"
                    className="w-full px-4 py-3 rounded-lg bg-black/50 border border-white/20 text-white placeholder-gray-500 focus:border-blue-400 focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Repository Name
                  </label>
                  <input
                    type="text"
                    value={repo}
                    onChange={(e) => setRepo(e.target.value)}
                    placeholder="e.g., react, typescript"
                    className="w-full px-4 py-3 rounded-lg bg-black/50 border border-white/20 text-white placeholder-gray-500 focus:border-blue-400 focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Branch
                  </label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="e.g., main, master"
                    className="w-full px-4 py-3 rounded-lg bg-black/50 border border-white/20 text-white placeholder-gray-500 focus:border-blue-400 focus:outline-none transition"
                  />
                </div>

                {error && (
                  <div className="p-4 rounded-lg bg-red-900/30 border border-red-400/50 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-200 text-sm">{error}</p>
                  </div>
                )}

                {success && (
                  <div className="p-4 rounded-lg bg-green-900/30 border border-green-400/50">
                    <p className="text-green-200 text-sm">{success}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Initializing...
                    </>
                  ) : (
                    'Start Chat Session'
                  )}
                </button>
              </form>

              <div className="mt-8 p-4 rounded-lg bg-blue-900/20 border border-blue-400/30">
                <h3 className="font-semibold mb-2 text-blue-200">ℹ️ How it works:</h3>
                <ul className="text-sm text-gray-300 space-y-1 list-disc list-inside">
                  <li>Enter your project's owner, name, and branch</li>
                  <li>Make sure documentation has been generated for this project</li>
                  <li>Ask any questions about the project's requirements, design, or architecture</li>
                  <li>The chatbot will answer based on the generated documentation</li>
                </ul>
              </div>
            </div>
          ) : currentSession ? (
            // Chat Interface
            <div className="flex flex-col h-[600px] rounded-2xl border border-white/10 bg-gradient-to-br from-black to-gray-900 overflow-hidden">
              {/* Chat Header */}
              <div className="border-b border-white/10 bg-black/50 p-4 md:p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold">
                      {currentSession.owner}/{currentSession.repo}
                    </h2>
                    <p className="text-sm text-gray-400">Branch: {currentSession.branch}</p>
                  </div>
                  <button
                    onClick={handleStartNew}
                    className="px-4 py-2 text-sm font-semibold rounded-lg bg-gray-700 hover:bg-gray-600 transition"
                  >
                    New Chat
                  </button>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
                {currentSession.messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    <div className="text-center">
                      <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-500" />
                      <p>No messages yet. Start by asking a question!</p>
                    </div>
                  </div>
                ) : (
                  currentSession.messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${
                        msg.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-lg ${
                          msg.role === 'user'
                            ? 'bg-blue-600/80 text-white rounded-br-none'
                            : 'bg-gray-800/80 text-gray-100 rounded-bl-none'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words">
                          {msg.content}
                        </p>
                        <p className="text-xs mt-1 opacity-70">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-800/80 text-gray-100 px-4 py-3 rounded-lg rounded-bl-none flex items-center gap-2">
                      <Loader className="w-4 h-4 animate-spin" />
                      <span className="text-sm">ChatBot is thinking...</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t border-white/10 bg-black/50 p-4 md:p-6 backdrop-blur-sm space-y-4">
                {error && (
                  <div className="p-3 rounded-lg bg-red-900/30 border border-red-400/50 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-200 text-xs">{error}</p>
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask a question about the project..."
                    disabled={isLoading}
                    className="flex-1 px-4 py-3 rounded-lg bg-black/50 border border-white/20 text-white placeholder-gray-500 focus:border-blue-400 focus:outline-none disabled:opacity-50 transition"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !inputMessage.trim()}
                    className="px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
                  >
                    {isLoading ? (
                      <Loader className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition flex items-center gap-2"
                    title="Clear conversation history"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
