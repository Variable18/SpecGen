import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { FloatingChatbot } from "./components/FloatingChatbot";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Home } from "./pages/Home";
import { ValidateRepo } from "./pages/ValidateRepo";
import { Architecture } from "./pages/Architecture";
import { GenerateDiagrams } from "./pages/GenerateDiagrams";
import { Documentation } from "./pages/Documentation";
import { Dashboard } from "./pages/Dashboard";
import { VersionDiff } from "./pages/VersionDiff";
import { QualityGates } from "./pages/QualityGates";
import { ChatbotProvider, useChatbot } from "./contexts/ChatbotContext";
import { ToastProvider } from "./contexts/ToastContext";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";

function AppContent() {
  const { isEnabled, owner, repo, branch } = useChatbot();
  const { theme } = useTheme();

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-black text-white' : 'bg-white text-gray-900'} flex flex-col transition-colors duration-200`}>
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/repo-validator" element={<ValidateRepo />} />
          <Route path="/architecture" element={<Architecture />} />
          <Route path="/generate-diagrams" element={<GenerateDiagrams />} />
          <Route path="/documentation" element={<Documentation />} />
          <Route path="/version-diff" element={<VersionDiff />} />
          <Route path="/quality-gates" element={<QualityGates />} />
        </Routes>
      </main>
      <Footer />
      
      {/* Floating Chatbot - appears when documentation is generated */}
      {isEnabled && owner && repo && branch && (
        <FloatingChatbot owner={owner} repo={repo} branch={branch} />
      )}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <ChatbotProvider>
            <AppContent />
          </ChatbotProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
