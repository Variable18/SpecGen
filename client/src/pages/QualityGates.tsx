import { useState, useEffect } from 'react';
import { CheckCircle2, Shield, TestTube, Gauge, Loader2, FileCheck, ScrollText, ArrowLeftRight, Activity, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { advancedFeaturesService } from '../services/advancedFeaturesService';
import type { QualityGatesResponse } from '../services/advancedFeaturesService';
import { activityLogService } from '../services/activityLogService';
import { useRepo } from '../contexts/RepoContext';

export function QualityGates() {
  const { currentRepo } = useRepo();
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [branch, setBranch] = useState('main');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QualityGatesResponse | null>(null);
  const traceId = activityLogService.getActiveTraceId();

  const canRun = owner.trim() && repo.trim() && branch.trim();

  // Auto-populate from RepoContext if available
  useEffect(() => {
    if (currentRepo && !owner && !repo) {
      setOwner(currentRepo.owner);
      setRepo(currentRepo.repo);
      setBranch(currentRepo.branch || 'main');
    }
  }, [currentRepo, owner, repo]);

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
    <div className="min-h-screen py-10 px-4 bg-black text-white">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Quality Gates Dashboard</h1>
            <p className="text-gray-400 mt-1">
              Coverage, lint, security, architecture drift, and release readiness score.
            </p>
          </div>
          <Link
            to="/version-diff"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Open Version Diff
          </Link>
        </div>

        <div className="rounded-2xl border p-4 bg-blue-900/10 border-blue-500/20">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 mt-0.5 text-blue-500" />
            <div>
              <p className="font-medium">How to test quality gates</p>
              <p className="text-sm text-gray-300">
                Enter owner/repo/branch and click Evaluate. Then open logs to track clone, scan, scoring, and final readiness calculation.
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                <span>Trace:</span>
                <span className="px-2 py-1 rounded border border-gray-500/30">{traceId}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border p-6 bg-gray-900/50 border-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <input
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="owner"
              className="px-4 py-2 rounded-lg border bg-black border-gray-700"
            />
            <input
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              placeholder="repo"
              className="px-4 py-2 rounded-lg border bg-black border-gray-700"
            />
            <input
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="branch"
              className="px-4 py-2 rounded-lg border bg-black border-gray-700"
            />
            <button
              onClick={runEvaluation}
              disabled={!canRun || loading}
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white transition-colors inline-flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Gauge className="w-4 h-4" />}
              Evaluate
            </button>
            <Link
              to="/activity-logs"
              className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors inline-flex items-center justify-center gap-2"
            >
              <Activity className="w-4 h-4" />
              View Logs
            </Link>
          </div>

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
        </div>

        {result && (
          <>
            <div className="rounded-2xl border p-6 bg-gradient-to-r from-purple-900/20 to-blue-900/20 border-purple-500/30">
              <p className="text-sm uppercase tracking-wide text-purple-500 font-semibold">Release Readiness</p>
              <p className="text-5xl font-bold mt-2">{result.readinessScore}</p>
              <p className="text-gray-400 mt-1">
                {result.owner}/{result.repo} • {result.branch}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {gateCards.map((gate) => (
                <div
                  key={gate.label}
                  className={`rounded-xl border p-5 ${
                    gate.passed
                      ? 'bg-green-900/10 border-green-500/30'
                      : 'bg-yellow-900/10 border-yellow-500/30'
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

            <div className="rounded-2xl border p-6 bg-gray-900/40 border-gray-800">
              <h3 className="text-xl font-semibold mb-4">Recommendations</h3>
              {result.suggestions.length === 0 ? (
                <p className="text-green-500">All major quality gates look good.</p>
              ) : (
                <ul className="space-y-2 list-disc pl-6">
                  {result.suggestions.map((s, idx) => (
                    <li key={idx} className="text-gray-300">{s}</li>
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
