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
import { ActivityLogs } from "./pages/ActivityLogs";
import DependencyReview from "./pages/DependencyReview";
import { ChatbotProvider, useChatbot } from "./contexts/ChatbotContext";
import { ToastProvider } from "./contexts/ToastContext";
import { RepoProvider } from "./contexts/RepoContext";
import RepoFeatureDashboard from "./pages/RepoFeatureDashboard";

function AppContent() {
  const { isEnabled, owner, repo, branch } = useChatbot();

  return (
    <div className="min-h-screen bg-black text-white flex flex-col transition-colors duration-200">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/repo-validator" element={<ValidateRepo />} />
          <Route path="/repo-dashboard" element={<RepoFeatureDashboard />} />
          <Route path="/architecture" element={<Architecture />} />
          <Route path="/generate-diagrams" element={<GenerateDiagrams />} />
          <Route path="/documentation" element={<Documentation />} />
          <Route path="/version-diff" element={<VersionDiff />} />
          <Route path="/quality-gates" element={<QualityGates />} />
          <Route path="/activity-logs" element={<ActivityLogs />} />
          <Route path="/dependency-review" element={<DependencyReview />} />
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
      <ToastProvider>
        <ChatbotProvider>
          <RepoProvider>
            <AppContent />
          </RepoProvider>
        </ChatbotProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
