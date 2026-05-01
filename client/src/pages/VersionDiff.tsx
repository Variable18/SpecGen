import { useMemo, useState, useEffect } from 'react';
import { ArrowLeftRight, GitCompare, Loader2, Activity, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { advancedFeaturesService } from '../services/advancedFeaturesService';
import type { VersionItem, VersionDiffResponse } from '../services/advancedFeaturesService';
import { activityLogService } from '../services/activityLogService';
import { useRepo } from '../contexts/RepoContext';

export function VersionDiff() {
  const { currentRepo } = useRepo();
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [branch, setBranch] = useState('main');
  const [artifactType, setArtifactType] = useState<'docs' | 'diagrams'>('docs');
  const [section, setSection] = useState('');
  const [versions, setVersions] = useState<VersionItem[]>([]);
  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');
  const [diffResult, setDiffResult] = useState<VersionDiffResponse | null>(null);
  const [loadingVersions, setLoadingVersions] = useState(false);
  const [loadingDiff, setLoadingDiff] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const traceId = activityLogService.getActiveTraceId();

  const canLoad = owner.trim() && repo.trim() && branch.trim();

  const selectedLeft = useMemo(() => versions.find(v => v._id === leftId), [versions, leftId]);
  const selectedRight = useMemo(() => versions.find(v => v._id === rightId), [versions, rightId]);

  // Auto-populate from RepoContext if available
  useEffect(() => {
    if (currentRepo && !owner && !repo) {
      setOwner(currentRepo.owner);
      setRepo(currentRepo.repo);
      setBranch(currentRepo.branch || 'main');
    }
  }, [currentRepo, owner, repo]);

  const handleLoadVersions = async () => {
    if (!canLoad) return;
    setError(null);
    setDiffResult(null);
    setLoadingVersions(true);
    try {
      const data = await advancedFeaturesService.listVersions({
        owner: owner.trim(),
        repo: repo.trim(),
        branch: branch.trim(),
        artifactType,
      });
      setVersions(data.versions || []);
      setLeftId(data.versions?.[1]?._id || data.versions?.[0]?._id || '');
      setRightId(data.versions?.[0]?._id || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load versions');
      setVersions([]);
      setLeftId('');
      setRightId('');
    } finally {
      setLoadingVersions(false);
    }
  };

  const handleDiff = async () => {
    if (!leftId || !rightId) return;
    setLoadingDiff(true);
    setError(null);
    try {
      const result = await advancedFeaturesService.diffVersions({
        leftId,
        rightId,
        section: section.trim() || undefined,
      });
      setDiffResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compare versions');
      setDiffResult(null);
    } finally {
      setLoadingDiff(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 bg-black text-white">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Version Diff View</h1>
            <p className="text-gray-400 mt-1">
              Compare generated docs/diagrams between commits.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>

        <div className="rounded-2xl border p-4 bg-blue-900/10 border-blue-500/20">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 mt-0.5 text-blue-500" />
            <div>
              <p className="font-medium">How to test quickly</p>
              <p className="text-sm text-gray-300">
                1) Enter owner/repo/branch → Load Versions, 2) pick two snapshots, 3) Compare, 4) open Activity Logs to see each backend step.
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
            <select
              value={artifactType}
              onChange={(e) => setArtifactType(e.target.value as 'docs' | 'diagrams')}
              className="px-4 py-2 rounded-lg border bg-black border-gray-700"
            >
              <option value="docs">Docs</option>
              <option value="diagrams">Diagrams</option>
            </select>
            <button
              onClick={handleLoadVersions}
              disabled={!canLoad || loadingVersions}
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white transition-colors"
            >
              {loadingVersions ? 'Loading...' : 'Load Versions'}
            </button>
          </div>

          {versions.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <select
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
                className="px-4 py-2 rounded-lg border bg-black border-gray-700"
              >
                <option value="">Select left version</option>
                {versions.map((v) => (
                  <option key={`left-${v._id}`} value={v._id}>
                    {v.commitSha.slice(0, 8)} • {new Date(v.createdAt).toLocaleString()}
                  </option>
                ))}
              </select>

              <select
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
                className="px-4 py-2 rounded-lg border bg-black border-gray-700"
              >
                <option value="">Select right version</option>
                {versions.map((v) => (
                  <option key={`right-${v._id}`} value={v._id}>
                    {v.commitSha.slice(0, 8)} • {new Date(v.createdAt).toLocaleString()}
                  </option>
                ))}
              </select>

              <input
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="optional section (e.g. requirements/hld)"
                className="px-4 py-2 rounded-lg border bg-black border-gray-700"
              />
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={handleDiff}
              disabled={!leftId || !rightId || loadingDiff}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white transition-colors"
            >
              {loadingDiff ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitCompare className="w-4 h-4" />}
              Compare
            </button>
            {selectedLeft && selectedRight && (
              <p className="text-sm text-gray-400">
                Left: {selectedLeft.commitSha.slice(0, 8)} vs Right: {selectedRight.commitSha.slice(0, 8)}
              </p>
            )}
            <Link
              to="/activity-logs"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
            >
              <Activity className="w-4 h-4" />
              View Logs
            </Link>
          </div>

          {error && (
            <p className="mt-4 text-sm text-red-500">{error}</p>
          )}
        </div>

        {diffResult && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border p-6 bg-green-900/10 border-green-500/30">
              <h3 className="text-lg font-semibold text-green-500 mb-3">Added ({diffResult.diff.addedCount})</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {diffResult.diff.addedPreview.length === 0 ? (
                  <p className="text-sm text-gray-500">No added lines.</p>
                ) : (
                  diffResult.diff.addedPreview.map((line, idx) => (
                    <pre key={`add-${idx}`} className="text-xs whitespace-pre-wrap break-words bg-black/20 rounded p-2">
                      + {line}
                    </pre>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border p-6 bg-red-900/10 border-red-500/30">
              <h3 className="text-lg font-semibold text-red-500 mb-3">Removed ({diffResult.diff.removedCount})</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {diffResult.diff.removedPreview.length === 0 ? (
                  <p className="text-sm text-gray-500">No removed lines.</p>
                ) : (
                  diffResult.diff.removedPreview.map((line, idx) => (
                    <pre key={`remove-${idx}`} className="text-xs whitespace-pre-wrap break-words bg-black/20 rounded p-2">
                      - {line}
                    </pre>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
