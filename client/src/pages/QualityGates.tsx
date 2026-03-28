import { useState } from 'react';
import { CheckCircle2, Shield, TestTube, Gauge, Loader2, FileCheck, ScrollText, ArrowLeftRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { advancedFeaturesService } from '../services/advancedFeaturesService';
import type { QualityGatesResponse } from '../services/advancedFeaturesService';

export function QualityGates() {
  const { theme } = useTheme();
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [branch, setBranch] = useState('main');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QualityGatesResponse | null>(null);

  const canRun = owner.trim() && repo.trim() && branch.trim();

  const runEvaluation = async () => {
    if (!canRun) return;
    setLoading(true);
    setError(null);
    try {
      const response = await advancedFeaturesService.evaluateQualityGates({
        owner: owner.trim(),
        repo: repo.trim(),
        branch: branch.trim(),
      });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to evaluate quality gates');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const gateCards = result
    ? [
        { label: 'Coverage', icon: <TestTube className="w-5 h-5" />, score: result.qualityGates.coverage.score, passed: result.qualityGates.coverage.passed },
        { label: 'Lint', icon: <FileCheck className="w-5 h-5" />, score: result.qualityGates.lint.score, passed: result.qualityGates.lint.passed },
        { label: 'Security', icon: <Shield className="w-5 h-5" />, score: result.qualityGates.security.score, passed: result.qualityGates.security.passed },
        { label: 'CI', icon: <CheckCircle2 className="w-5 h-5" />, score: result.qualityGates.ci.score, passed: result.qualityGates.ci.passed },
        { label: 'Documentation', icon: <ScrollText className="w-5 h-5" />, score: result.qualityGates.documentation.score, passed: result.qualityGates.documentation.passed },
        {
          label: 'Architecture Drift',
          icon: <Gauge className="w-5 h-5" />,
          score: result.qualityGates.architectureDrift.score,
          passed: result.qualityGates.architectureDrift.risk === 'low',
        },
      ]
    : [];

  return (
    <div className={`min-h-screen py-10 px-4 ${theme === 'dark' ? 'bg-black text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Quality Gates Dashboard</h1>
            <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
              Coverage, lint, security, architecture drift, and release readiness score.
            </p>
          </div>
          <Link
            to="/version-diff"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white border hover:bg-gray-100'} transition-colors`}
          >
            <ArrowLeftRight className="w-4 h-4" />
            Open Version Diff
          </Link>
        </div>

        <div className={`rounded-2xl border p-6 ${theme === 'dark' ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="owner"
              className={`px-4 py-2 rounded-lg border ${theme === 'dark' ? 'bg-black border-gray-700' : 'bg-white border-gray-300'}`}
            />
            <input
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              placeholder="repo"
              className={`px-4 py-2 rounded-lg border ${theme === 'dark' ? 'bg-black border-gray-700' : 'bg-white border-gray-300'}`}
            />
            <input
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="branch"
              className={`px-4 py-2 rounded-lg border ${theme === 'dark' ? 'bg-black border-gray-700' : 'bg-white border-gray-300'}`}
            />
            <button
              onClick={runEvaluation}
              disabled={!canRun || loading}
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white transition-colors inline-flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Gauge className="w-4 h-4" />}
              Evaluate
            </button>
          </div>

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
        </div>

        {result && (
          <>
            <div className={`rounded-2xl border p-6 ${theme === 'dark' ? 'bg-gradient-to-r from-purple-900/20 to-blue-900/20 border-purple-500/30' : 'bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200'}`}>
              <p className="text-sm uppercase tracking-wide text-purple-500 font-semibold">Release Readiness</p>
              <p className="text-5xl font-bold mt-2">{result.readinessScore}</p>
              <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
                {result.owner}/{result.repo} • {result.branch}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {gateCards.map((gate) => (
                <div
                  key={gate.label}
                  className={`rounded-xl border p-5 ${
                    gate.passed
                      ? theme === 'dark'
                        ? 'bg-green-900/10 border-green-500/30'
                        : 'bg-green-50 border-green-200'
                      : theme === 'dark'
                      ? 'bg-yellow-900/10 border-yellow-500/30'
                      : 'bg-yellow-50 border-yellow-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {gate.icon}
                      <h3 className="font-semibold">{gate.label}</h3>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${gate.passed ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
                      {gate.passed ? 'PASS' : 'ATTN'}
                    </span>
                  </div>
                  <p className="text-3xl font-bold mt-3">{gate.score}</p>
                </div>
              ))}
            </div>

            <div className={`rounded-2xl border p-6 ${theme === 'dark' ? 'bg-gray-900/40 border-gray-800' : 'bg-white border-gray-200'}`}>
              <h3 className="text-xl font-semibold mb-4">Recommendations</h3>
              {result.suggestions.length === 0 ? (
                <p className="text-green-500">All major quality gates look good.</p>
              ) : (
                <ul className="space-y-2 list-disc pl-6">
                  {result.suggestions.map((s, idx) => (
                    <li key={idx} className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{s}</li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
