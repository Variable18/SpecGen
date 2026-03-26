import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Minimize2, Loader, AlertCircle, Sparkles, Download, Trash2 } from 'lucide-react';
import { chatbotService } from '../services/chatbotService';
import type { ChatMessage } from '../services/chatbotService';
import { MarkdownText } from './MarkdownText';
import { downloadAsFile, formatDateForFilename } from '../utils/clipboard';
import { useToast } from '../contexts/ToastContext';

interface FloatingChatbotProps {
  owner: string;
  repo: string;
  branch: string;
}

export function FloatingChatbot({ owner, repo, branch }: FloatingChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize session when opened for the first time
  useEffect(() => {
    if (isOpen && !isInitialized) {
      initializeSession();
    }
  }, [isOpen, isInitialized]);

  const initializeSession = async () => {
    setIsLoading(true);
    setError('');

    try {
      const result = await chatbotService.initSession({
        owner,
        repo,
        branch,
      });

      setSessionId(result.sessionId);
      setIsInitialized(true);

      // Load chat history if exists
      const history = await chatbotService.getHistory(result.sessionId);
      setMessages(history.conversationHistory || []);

      // Add welcome message if no history
      if (!history.conversationHistory || history.conversationHistory.length === 0) {
        setMessages([
          {
            role: 'assistant',
            content: `👋 Hi! I'm your AI assistant for **${owner}/${repo}**. I have access to all the generated documentation including requirements, design, test plans, and deployment guides. Ask me anything about this project!`,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to initialize chatbot';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputMessage.trim() || !sessionId || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setError('');

    // Add user message to UI immediately
    const newUserMessage: ChatMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const result = await chatbotService.sendMessage({
        sessionId,
        message: userMessage,
      });

      // Add assistant response
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: result.response,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMsg);
      // Remove the user message on error
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestedQuestion = (question: string) => {
    setInputMessage(question);
  };

  const suggestedQuestions = [
    "What are the main features of this project?",
    "What technologies and frameworks are used?",
    "How do I deploy this application?",
    "What testing strategies are recommended?",
    "Explain the system architecture",
  ];

  const exportConversation = () => {
    if (messages.length === 0) {
      toast.warning('No messages to export');
      return;
    }

    const content = messages
      .map((msg) => {
        const time = new Date(msg.timestamp).toLocaleString();
        const role = msg.role === 'user' ? 'You' : 'AI Assistant';
        return `[${time}] ${role}:\n${msg.content}\n`;
      })
      .join('\n---\n\n');

    const header = `# Chat Conversation\nRepository: ${owner}/${repo}\nBranch: ${branch}\nExported: ${new Date().toLocaleString()}\n\n---\n\n`;
    const fullContent = header + content;

    downloadAsFile(
      fullContent,
      `chat-${owner}-${repo}-${formatDateForFilename()}.md`,
      'text/markdown'
    );

    toast.success('Conversation exported successfully!');
  };

  const clearConversation = async () => {
    if (!sessionId) return;

    if (!confirm('Are you sure you want to clear the conversation history?')) {
      return;
    }

    try {
      await chatbotService.clearHistory({ sessionId });
      setMessages([
        {
          role: 'assistant',
          content: `👋 Hi! I'm your AI assistant for **${owner}/${repo}**. I have access to all the generated documentation. Ask me anything about this project!`,
          timestamp: new Date().toISOString(),
        },
      ]);
      toast.success('Conversation cleared');
    } catch (err) {
      toast.error('Failed to clear conversation');
    }
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-4 w-96 h-[600px] bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl shadow-2xl border border-purple-500/30 flex flex-col overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-white" />
              <div>
                <h3 className="font-semibold text-white">AI Documentation Assistant</h3>
                <p className="text-xs text-purple-100">{owner}/{repo}</p>
              </div>
            </div>
            <div className="flex items-center space-x-1">
              <button
                onClick={exportConversation}
                className="text-white hover:bg-white/20 rounded-lg p-1.5 transition-colors"
                title="Export conversation"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={clearConversation}
                className="text-white hover:bg-white/20 rounded-lg p-1.5 transition-colors"
                title="Clear conversation"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={toggleChat}
                className="text-white hover:bg-white/20 rounded-lg p-1.5 transition-colors"
                title="Minimize"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                onClick={toggleChat}
                className="text-white hover:bg-white/20 rounded-lg p-1.5 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900/50">
            {isLoading && messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <Loader className="w-8 h-8 animate-spin mb-2" />
                <p>Initializing AI assistant...</p>
              </div>
            ) : (
              <>
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                          : 'bg-gray-800 text-gray-100 border border-gray-700'
                      }`}
                    >
                      {msg.role === 'assistant' ? (
                        <MarkdownText content={msg.content} className="text-sm" />
                      ) : (
                        <div className="text-sm whitespace-pre-wrap break-words">
                          {msg.content}
                        </div>
                      )}
                      <div
                        className={`text-xs mt-2 ${
                          msg.role === 'user' ? 'text-purple-200' : 'text-gray-500'
                        }`}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Suggested Questions - Show only when there's just the welcome message */}
                {messages.length === 1 && !isLoading && (
                  <div className="space-y-2">
                    <p className="text-sm text-gray-400 font-medium">Try asking:</p>
                    <div className="grid gap-2">
                      {suggestedQuestions.map((question, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSuggestedQuestion(question)}
                          className="text-left text-sm bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700 hover:border-purple-500/50 rounded-lg px-3 py-2 text-gray-300 hover:text-white transition-all"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {isLoading && messages.length > 0 && (
                  <div className="flex justify-start">
                    <div className="bg-gray-800 border border-gray-700 rounded-2xl px-4 py-3">
                      <Loader className="w-5 h-5 animate-spin text-purple-400" />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <div className="px-4 py-2 bg-red-500/10 border-t border-red-500/30 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Input Area */}
          <form onSubmit={handleSendMessage} className="p-4 bg-gray-900 border-t border-gray-700">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask about the documentation..."
                disabled={isLoading || !isInitialized}
                className="flex-1 bg-gray-800 text-white placeholder-gray-500 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 border border-gray-700 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isLoading || !isInitialized}
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl p-2.5 hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={toggleChat}
        className={`${
          isOpen ? 'scale-0' : 'scale-100'
        } transition-transform duration-200 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-full p-4 shadow-2xl hover:shadow-purple-500/50 group relative`}
        title="Open AI Assistant"
      >
        <MessageSquare className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900 animate-pulse"></span>
        
        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block">
          <div className="bg-gray-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap shadow-lg border border-gray-700">
            Ask AI about your docs
            <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
          </div>
        </div>
      </button>

      <style>{`
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
