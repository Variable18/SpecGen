import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRepo } from "../contexts/RepoContext";
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Github,
  GitBranch,
  Shield,
  Code,
  Copy,
  Check,
  ExternalLink,
  AlertTriangle,
  Layers,
  FileText,
} from "lucide-react";

type ValidationResult = {
  ok: boolean;
  exists?: boolean;
  accessible?: boolean;
  hasCode?: boolean;
  owner?: string;
  repo?: string;
  branch?: string;
  defaultBranch?: string;
  branches?: string[];
  codeMetrics?: {
    fileCount: number;
    languages: string[];
    primaryLanguage: string;
    languagePercentages?: Record<string, number>;
    hasTests: boolean;
    hasReadme: boolean;
    hasLicense: boolean;
    hasCI: boolean;
    hasDockerfile: boolean;
    configFiles: string[];
    qualityScore: number;
    projectType: string;
  };
  reason?: string;
};

export function RepoValidator() {
  const navigate = useNavigate();
  const { setCurrentRepo, setIsValidating } = useRepo();

  const [url, setUrl] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [urlError, setUrlError] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Validate GitHub URL format
  const validateUrl = (input: string): boolean => {
    if (!input) {
      setUrlError("");
      return false;
    }
    try {
      const urlObj = new URL(input);
      if (urlObj.hostname !== "github.com") {
        setUrlError("Must be a GitHub.com repository URL");
        return false;
      }
      const pathParts = urlObj.pathname.split("/").filter(Boolean);
      if (pathParts.length < 2) {
        setUrlError("Invalid repository URL format");
        return false;
      }
      setUrlError("");
      return true;
    } catch {
      setUrlError("Invalid URL format");
      return false;
    }
  };

  // Handle URL input change
  const handleUrlChange = (value: string) => {
    setUrl(value);
    if (value) validateUrl(value);
    else setUrlError("");
  };

  // Copy to clipboard
  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  async function validateRepo() {
    if (!validateUrl(url)) return;

    setLoading(true);
    setIsValidating(true);
    setResult(null);
    setUrlError("");

    try {
      console.debug("🔍 [VALIDATION] Starting repository validation for:", url);
      
      const res = await fetch("/api/validate-repo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, branch: selectedBranch || undefined }),
      });

      if (!res.ok) {
        console.error("❌ [VALIDATION] Server returned error:", res.status);
        const data = await res
          .json()
          .catch(() => ({ ok: false, reason: `Server error: ${res.status}` }));
        setResult(data);
        setIsValidating(false);
        return;
      }

      const data = await res.json();
      console.debug("✅ [VALIDATION] Validation response received:", {
        ok: data.ok,
        exists: data.exists,
        accessible: data.accessible,
        hasCode: data.hasCode,
        owner: data.owner,
        repo: data.repo,
        branch: data.branch,
      });
      
      setResult(data);

      // If validation passed, fetch dependency info and set repo context
      if (data.ok && data.owner && data.repo) {
        console.debug("✅ [VALIDATION] Validation successful! Setting repo context and navigating...");
        try {
          // Fetch dependency report for this repo
          const depRes = await fetch("/api/dependency-check");
          const depData = await depRes.json();
          console.debug("📦 [DEPENDENCY] Dependency check completed:", depData);
          
          // Set the validated repo in context
          setCurrentRepo({
            url,
            owner: data.owner,
            repo: data.repo,
            branch: data.branch || selectedBranch || "main",
            analysis: data.codeMetrics || {},
            dependencyReport: depData.report || {},
            validatedAt: new Date().toISOString(),
          });

          // Navigate to feature dashboard
          setTimeout(() => {
            console.debug("🚀 Navigating to /repo-dashboard");
            navigate("/repo-dashboard");
          }, 500);
        } catch (err) {
          console.error("Failed to fetch dependency info:", err);
          // Still set the repo even if dependency check fails
          setCurrentRepo({
            url,
            owner: data.owner,
            repo: data.repo,
            branch: data.branch || selectedBranch || "main",
            analysis: data.codeMetrics || {},
            dependencyReport: {},
            validatedAt: new Date().toISOString(),
          });
          setTimeout(() => {
            console.debug("🚀 Navigating to /repo-dashboard (without dependency data)");
            navigate("/repo-dashboard");
          }, 500);
        }
      }
    } catch (err) {
      console.error("❌ [VALIDATION] Validation error:", err);
      setResult({
        ok: false,
        reason:
          "Cannot connect to server. Make sure the backend is running on port 3000.",
      });
      setIsValidating(false);
    } finally {
      setLoading(false);
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && url && !loading) {
      validateRepo();
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#020202]">
      {/* ========================================================= */}
      {/* CINEMATIC BACKGROUND SYSTEM */}
      {/* ========================================================= */}

      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {/* TOP GLOBAL LIGHT */}
        <div
          className="absolute top-[-30%] left-1/2 h-[1400px] w-[1800px] -translate-x-1/2 opacity-90"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 30%, rgba(255,255,255,0.03) 45%, transparent 75%)',
            filter: 'blur(120px)',
          }}
        />

        {/* LEFT LIGHT BEAM */}
        <div
          className="absolute top-[-10%] left-[5%] h-[1000px] w-[400px] rotate-[-25deg] opacity-40"
          style={{
            background:
              'linear-gradient(to bottom, rgba(255,255,255,0.12), transparent)',
            filter: 'blur(100px)',
          }}
        />

        {/* RIGHT LIGHT BEAM */}
        <div
          className="absolute top-[-10%] right-[5%] h-[1000px] w-[400px] rotate-[25deg] opacity-40"
          style={{
            background:
              'linear-gradient(to bottom, rgba(255,255,255,0.12), transparent)',
            filter: 'blur(100px)',
          }}
        />

        {/* CENTER HAZE */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 50% 10%, rgba(255,255,255,0.12), transparent 50%)',
            filter: 'blur(80px)',
          }}
        />

        {/* SUBTLE GRID */}
        <div
          className="absolute inset-0 opacity-[0.018]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)',
            backgroundSize: '70px 70px',
          }}
        />

        {/* DARK FADE */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(2,2,2,0.92)_100%)]" />
      </div>

      {/* ========================================================= */}
      {/* CONTENT */}
      {/* ========================================================= */}

      <div className="relative z-10 mx-auto max-w-6xl px-6 lg:px-8 py-20 md:py-32 min-h-screen flex flex-col justify-center">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 backdrop-blur-xl mb-8">
            <Shield className="h-4 w-4 text-white/80" />
            <span className="text-sm text-white/80">Repository Validation</span>
          </div>
          <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold leading-[0.95] tracking-[-0.07em] text-white mb-6">
            Validate
            <br />
            Repository
          </h1>
          <p className="text-lg md:text-xl text-white/60 max-w-3xl mx-auto leading-relaxed">
            Verify GitHub repository accessibility and code presence before
            generating comprehensive SDLC documentation
          </p>
        </div>

        {/* Input Card */}
        <div className="relative mb-12">
          {/* atmospheric glow */}
          <div
            className="absolute inset-0 rounded-[36px] opacity-25"
            style={{
              background:
                'radial-gradient(circle at top, rgba(255,255,255,0.12), transparent 70%)',
              filter: 'blur(90px)',
            }}
          />

          {/* glass panel */}
          <div className="relative overflow-hidden rounded-[36px] border border-white/[0.08] bg-[rgba(255,255,255,0.015)] p-8 lg:p-10 backdrop-blur-3xl">
            {/* cinematic reflection */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.05),transparent_35%)] pointer-events-none" />

            {/* content */}
            <div className="relative z-10">
              {/* header */}
              <div className="mb-8 flex items-center gap-3">
                <Github className="h-5 w-5 text-white/75" />
                <label className="text-sm font-medium tracking-tight text-white/80">
                  Repository URL
                </label>
              </div>

              {/* input row */}
              <div className="flex flex-col gap-4 sm:flex-row">
                {/* input */}
                <div className="flex-1">
                  <input
                    value={url}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="https://github.com/owner/repository"
                    disabled={loading}
                    className={`w-full rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-4 text-white placeholder:text-white/25 backdrop-blur-xl transition-all focus:border-white/[0.14] focus:outline-none focus:ring-0 ${
                      urlError ? "border-red-500/40" : ""
                    }`}
                  />
                  {urlError && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-red-400/80">
                      <AlertTriangle className="h-4 w-4" />
                      <span>{urlError}</span>
                    </div>
                  )}
                </div>

                {/* button */}
                <button
                  onClick={validateRepo}
                  disabled={!url || loading}
                  className="rounded-2xl border border-white/[0.08] bg-white px-8 py-4 font-semibold text-black transition-all duration-300 hover:scale-[1.02] hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Analyzing
                    </>
                  ) : (
                    <>
                      <Shield className="h-5 w-5" />
                      Analyze
                    </>
                  )}
                </button>
              </div>

              {/* branch selector */}
              {result?.branches && result.branches.length > 0 && (
                <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
                  <div className="flex items-center gap-4">
                    <GitBranch className="h-5 w-5 text-white/70" />
                    <div className="flex-1">
                      <label className="mb-2 block text-sm text-white/50">
                        Select Branch
                      </label>
                      <select
                        value={selectedBranch}
                        onChange={(e) => setSelectedBranch(e.target.value)}
                        className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-white focus:outline-none"
                      >
                        <option value="">{result.defaultBranch} (default)</option>
                        {result.branches
                          .filter((b) => b !== result.defaultBranch)
                          .map((branch) => (
                            <option key={branch} value={branch}>
                              {branch}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Status Message */}
              {result && !loading && (
                <div
                  className={`mt-4 flex items-center gap-2 text-sm ${
                    result.ok ? "text-white/70" : "text-red-400/80"
                  }`}
                >
                  {result.ok ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <XCircle className="h-5 w-5" />
                  )}
                  <span className="font-medium">
                    {result.ok
                      ? "✓ Validation passed successfully"
                      : result.reason || "Validation failed"}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Loading State - Full Page Overlay */}
        {loading && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-3xl z-50 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="mx-auto mb-6 h-12 w-12 animate-spin text-white" />
              <h3 className="mb-2 text-xl font-semibold text-white">
                Analyzing Repository
              </h3>
              <p className="text-white/45">
                Scanning architecture and repository structure...
              </p>
            </div>
          </div>
        )}

        {/* Results Display */}
        {result && !loading && (
          <div className="space-y-6 animate-slide-up">
            {/* Summary Card */}
            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-purple-900/20 via-black to-green-900/10 p-4 sm:p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Github className="w-5 h-5 text-green-400" />
                  <h3 className="text-base sm:text-lg font-semibold">
                    Repository Information
                  </h3>
                </div>
                <a
                  href={`https://github.com/${result.owner}/${result.repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs sm:text-sm text-purple-400 hover:text-purple-300 transition-colors"
                >
                  <span className="hidden sm:inline">View on GitHub</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                <div className="group relative flex items-center gap-3 p-3 rounded-lg bg-black/40 border border-white/5 hover:border-purple-500/30 transition-all">
                  <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0"></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-500">Owner</p>
                    <p className="font-mono text-sm text-white truncate">
                      {result.owner || "-"}
                    </p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(result.owner || "", "owner")}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/10 rounded"
                    title="Copy owner"
                  >
                    {copiedField === "owner" ? (
                      <Check className="w-3.5 h-3.5 text-green-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </button>
                </div>
                <div className="group relative flex items-center gap-3 p-3 rounded-lg bg-black/40 border border-white/5 hover:border-green-500/30 transition-all">
                  <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0"></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-500">Repository</p>
                    <p className="font-mono text-sm text-white truncate">
                      {result.repo || "-"}
                    </p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(result.repo || "", "repo")}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/10 rounded"
                    title="Copy repository name"
                  >
                    {copiedField === "repo" ? (
                      <Check className="w-3.5 h-3.5 text-green-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </button>
                </div>
                <div className="group relative flex items-center gap-3 p-3 rounded-lg bg-black/40 border border-white/5 hover:border-blue-500/30 transition-all">
                  <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-500">Branch</p>
                    <p className="font-mono text-sm text-white truncate">
                      {result.branch || "-"}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      copyToClipboard(result.branch || "", "branch")
                    }
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/10 rounded"
                    title="Copy branch name"
                  >
                    {copiedField === "branch" ? (
                      <Check className="w-3.5 h-3.5 text-green-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Code Metrics Card */}
            {result.codeMetrics && (
              <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-blue-900/20 via-black to-purple-900/10 p-4 sm:p-6 backdrop-blur-sm">
                <div className="flex items-center gap-3 mb-4">
                  <Code className="w-5 h-5 text-blue-400" />
                  <h3 className="text-base sm:text-lg font-semibold">
                    Code Analysis
                  </h3>
                  <div className="ml-auto flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          i < result.codeMetrics!.qualityScore
                            ? "bg-green-400"
                            : "bg-gray-700"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Project Type & Stats */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30">
                      <p className="text-xs text-gray-400 mb-1">Project Type</p>
                      <p className="font-semibold text-sm text-blue-300">
                        {result.codeMetrics.projectType}
                      </p>
                    </div>
                    <div className="flex-1 p-3 rounded-lg bg-green-500/10 border border-green-500/30">
                      <p className="text-xs text-gray-400 mb-1">Code Files</p>
                      <p className="font-semibold text-sm text-green-300">
                        {result.codeMetrics.fileCount} files
                      </p>
                    </div>
                  </div>

                  {/* Languages */}
                  {result.codeMetrics.languages.length > 0 && (
                    <div className="p-3 rounded-lg bg-black/40 border border-white/5">
                      <p className="text-xs text-gray-400 mb-2">
                        Languages Detected
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {result.codeMetrics?.languages
                          .slice(0, 6)
                          .map((lang, idx) => (
                            <span
                              key={lang}
                              className={`px-2 py-1 rounded text-xs font-medium ${
                                idx === 0
                                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                  : "bg-gray-700/50 text-gray-300"
                              }`}
                              title={
                                result.codeMetrics?.languagePercentages?.[lang]
                                  ? `${result.codeMetrics.languagePercentages[lang]}%`
                                  : undefined
                              }
                            >
                              {lang}
                              {result.codeMetrics?.languagePercentages?.[
                                lang
                              ] && (
                                <span className="ml-1 text-[10px] opacity-70">
                                  {result.codeMetrics.languagePercentages[lang]}
                                  %
                                </span>
                              )}
                            </span>
                          ))}
                        {result.codeMetrics?.languages.length &&
                          result.codeMetrics.languages.length > 6 && (
                            <span className="px-2 py-1 rounded text-xs text-gray-400">
                              +{result.codeMetrics.languages.length - 6} more
                            </span>
                          )}
                      </div>
                    </div>
                  )}

                  {/* Quality Indicators */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div
                      className={`p-2 rounded-lg border text-center transition-all cursor-help ${
                        result.codeMetrics.hasReadme
                          ? "bg-green-500/10 border-green-500/30 hover:border-green-500/50"
                          : "bg-gray-700/20 border-gray-700/30 hover:border-gray-700/50"
                      }`}
                      title="A good README helps others understand your project"
                    >
                      <p className="text-xs text-gray-400">README</p>
                      <p className="text-lg">
                        {result.codeMetrics.hasReadme ? "✓" : "✗"}
                      </p>
                    </div>
                    <div
                      className={`p-2 rounded-lg border text-center transition-all cursor-help ${
                        result.codeMetrics.hasTests
                          ? "bg-green-500/10 border-green-500/30 hover:border-green-500/50"
                          : "bg-gray-700/20 border-gray-700/30 hover:border-gray-700/50"
                      }`}
                      title="Tests ensure code quality and reliability"
                    >
                      <p className="text-xs text-gray-400">Tests</p>
                      <p className="text-lg">
                        {result.codeMetrics.hasTests ? "✓" : "✗"}
                      </p>
                    </div>
                    <div
                      className={`p-2 rounded-lg border text-center transition-all cursor-help ${
                        result.codeMetrics.hasCI
                          ? "bg-green-500/10 border-green-500/30 hover:border-green-500/50"
                          : "bg-gray-700/20 border-gray-700/30 hover:border-gray-700/50"
                      }`}
                      title="CI/CD automates testing and deployment"
                    >
                      <p className="text-xs text-gray-400">CI/CD</p>
                      <p className="text-lg">
                        {result.codeMetrics.hasCI ? "✓" : "✗"}
                      </p>
                    </div>
                    <div
                      className={`p-2 rounded-lg border text-center transition-all cursor-help ${
                        result.codeMetrics.hasLicense
                          ? "bg-green-500/10 border-green-500/30 hover:border-green-500/50"
                          : "bg-gray-700/20 border-gray-700/30 hover:border-gray-700/50"
                      }`}
                      title="A license clarifies how others can use your code"
                    >
                      <p className="text-xs text-gray-400">License</p>
                      <p className="text-lg">
                        {result.codeMetrics.hasLicense ? "✓" : "✗"}
                      </p>
                    </div>
                  </div>

                  {/* Config Files */}
                  {result.codeMetrics.configFiles.length > 0 && (
                    <div className="p-3 rounded-lg bg-black/40 border border-white/5">
                      <p className="text-xs text-gray-400 mb-2">
                        Configuration Files
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {result.codeMetrics.configFiles.map((file, idx) => (
                          <span
                            key={`${file}-${idx}`}
                            className="px-2 py-0.5 rounded text-xs font-mono bg-gray-700/50 text-gray-300"
                          >
                            {file}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Validation Checks */}
            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-green-900/20 via-black to-purple-900/10 p-4 sm:p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <Shield className="w-5 h-5 text-purple-400" />
                <h3 className="text-base sm:text-lg font-semibold">
                  Validation Checks
                </h3>
              </div>
              <div className="space-y-3">
                {/* Exists Check */}
                <div
                  className={`flex items-start gap-3 p-3 sm:p-4 rounded-lg border transition-all ${
                    result.exists
                      ? "bg-green-500/10 border-green-500/30"
                      : "bg-red-500/10 border-red-500/30"
                  }`}
                >
                  {result.exists ? (
                    <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm sm:text-base">
                      Repository Exists
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {result.exists
                        ? "Repository found on GitHub"
                        : "Repository not found"}
                    </p>
                  </div>
                </div>

                {/* Accessible Check */}
                <div
                  className={`flex items-start gap-3 p-3 sm:p-4 rounded-lg border transition-all ${
                    result.accessible
                      ? "bg-green-500/10 border-green-500/30"
                      : "bg-red-500/10 border-red-500/30"
                  }`}
                >
                  {result.accessible ? (
                    <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm sm:text-base">
                      Publicly Accessible
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {result.accessible
                        ? "Repository is publicly accessible"
                        : "Access denied or rate limited"}
                    </p>
                  </div>
                </div>

                {/* Has Code Check */}
                <div
                  className={`flex items-start gap-3 p-3 sm:p-4 rounded-lg border transition-all ${
                    result.hasCode
                      ? "bg-green-500/10 border-green-500/30"
                      : "bg-yellow-500/10 border-yellow-500/30"
                  }`}
                >
                  {result.hasCode ? (
                    <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm sm:text-base">
                      Contains Code
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {result.hasCode
                        ? "Code files detected in repository"
                        : "No code files found (docs only)"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            {result.ok && (
              <div className="rounded-2xl border border-green-500/30 bg-gradient-to-br from-green-900/20 to-black p-4 sm:p-6 backdrop-blur-sm animate-slide-up">
                <div className="flex flex-col sm:flex-row items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                  <div className="flex-1 w-full">
                    <h3 className="text-base sm:text-lg font-semibold mb-2 text-green-400">
                      Repository Validated Successfully!
                    </h3>
                    <p className="text-gray-300 text-sm mb-4">
                      Your repository has passed all validation checks. Choose an action below to generate documentation, diagrams, or view dependency analysis.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 w-full">
                      <button
                        onClick={async () => {
                          console.debug("📄 [DOCS] Starting documentation generation...");
                          setLoading(true);
                          try {
                            const res = await fetch("/api/generate-docs", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                url,
                                branch: selectedBranch || result.defaultBranch || "main",
                              }),
                            });
                            const docs = await res.json();
                            console.debug("📄 [DOCS] Response received:", { ok: docs.ok });
                            if (docs.ok) {
                              console.debug("📄 [DOCS] Navigation to /documentation");
                              navigate("/documentation", { state: { docs: docs.docs } });
                            } else {
                              alert("Failed to generate documentation: " + docs.reason);
                            }
                          } catch (err) {
                            console.error("❌ [DOCS] Error:", err);
                            alert("Error generating documentation: " + String(err));
                          } finally {
                            setLoading(false);
                          }
                        }}
                        disabled={loading}
                        className="flex-1 flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-medium bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 disabled:opacity-50 transition-all transform hover:scale-105 shadow-lg shadow-green-500/25 text-sm"
                      >
                        <FileText className="w-4 h-4" />
                        Generate Documentation
                      </button>
                      <button
                        onClick={async () => {
                          console.debug("📊 [DIAGRAM] Starting diagram generation...");
                          setLoading(true);
                          try {
                            const res = await fetch("/api/generate-diagram", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                url,
                                branch: selectedBranch || result.defaultBranch || "main",
                              }),
                            });
                            const diagrams = await res.json();
                            console.debug("📊 [DIAGRAM] Response received:", { ok: diagrams.ok });
                            if (diagrams.ok) {
                              console.debug("📊 [DIAGRAM] Navigation to /generate-diagrams");
                              navigate("/generate-diagrams", {
                                state: {
                                  owner: result.owner,
                                  repo: result.repo,
                                  branch: result.branch,
                                  diagrams: diagrams.diagrams,
                                  url,
                                },
                              });
                            } else {
                              alert("Failed to generate diagrams: " + diagrams.reason);
                            }
                          } catch (err) {
                            console.error("❌ [DIAGRAM] Error:", err);
                            alert("Error generating diagrams: " + String(err));
                          } finally {
                            setLoading(false);
                          }
                        }}
                        disabled={loading}
                        className="flex-1 flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-medium bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 transition-all transform hover:scale-105 shadow-lg shadow-purple-500/25 text-sm"
                      >
                        <Layers className="w-4 h-4" />
                        Generate Diagrams
                      </button>
                      <button
                        onClick={async () => {
                          console.debug("📦 [DEPENDENCY] Starting dependency check...");
                          setLoading(true);
                          try {
                            const targetUrl = `https://github.com/${result.owner}/${result.repo}`;
                            const branchToUse = result.branch || selectedBranch || result.defaultBranch || "main";
                            console.debug("📦 [DEPENDENCY] Fetching:", { targetUrl, branch: branchToUse });
                            const res = await fetch(`/api/dependency-check?url=${encodeURIComponent(targetUrl)}&branch=${encodeURIComponent(branchToUse)}`);
                            const depData = await res.json();
                            console.debug("📦 [DEPENDENCY] Response received:", depData);
                            if (depData.report || Object.keys(depData || {}).length > 0) {
                              console.debug("📦 [DEPENDENCY] Navigation to /dependency-review");
                              navigate("/dependency-review", {
                                state: {
                                  dependencyReport: depData.report || depData,
                                },
                              });
                            } else {
                              alert("No dependency data available");
                            }
                          } catch (err) {
                            console.error("❌ [DEPENDENCY] Error:", err);
                            alert("Error fetching dependency review: " + String(err));
                          } finally {
                            setLoading(false);
                          }
                        }}
                        disabled={loading}
                        className="flex-1 flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-medium bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 disabled:opacity-50 transition-all transform hover:scale-105 shadow-lg shadow-red-500/25 text-sm"
                      >
                        <AlertCircle className="w-4 h-4" />
                        View Dependencies
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!result && !loading && (
          <div className="text-center py-16 animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-purple-500/20 to-green-500/20 mb-4">
              <Github className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500">
              Enter a GitHub repository URL above to begin validation
            </p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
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
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        
        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }
        
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
      `}</style>
    </section>
  );
}