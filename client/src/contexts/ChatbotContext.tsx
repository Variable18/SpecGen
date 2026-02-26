import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

interface ChatbotContextType {
  isEnabled: boolean;
  owner: string;
  repo: string;
  branch: string;
  enableChatbot: (owner: string, repo: string, branch: string) => void;
  disableChatbot: () => void;
}

const ChatbotContext = createContext<ChatbotContextType | undefined>(undefined);

export function ChatbotProvider({ children }: { children: ReactNode }) {
  const [isEnabled, setIsEnabled] = useState(false);
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [branch, setBranch] = useState('main');

  const enableChatbot = (newOwner: string, newRepo: string, newBranch: string) => {
    setOwner(newOwner);
    setRepo(newRepo);
    setBranch(newBranch);
    setIsEnabled(true);
  };

  const disableChatbot = () => {
    setIsEnabled(false);
  };

  return (
    <ChatbotContext.Provider
      value={{
        isEnabled,
        owner,
        repo,
        branch,
        enableChatbot,
        disableChatbot,
      }}
    >
      {children}
    </ChatbotContext.Provider>
  );
}

export function useChatbot() {
  const context = useContext(ChatbotContext);
  if (context === undefined) {
    throw new Error('useChatbot must be used within a ChatbotProvider');
  }
  return context;
}
