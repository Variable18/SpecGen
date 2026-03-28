import { useMemo, useState } from 'react';
import { ArrowLeftRight, GitCompare, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { advancedFeaturesService } from '../services/advancedFeaturesService';
import type { VersionItem, VersionDiffResponse } from '../services/advancedFeaturesService';

export function VersionDiff() {
  const { theme } = useTheme();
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

  const canLoad = owner.trim() && repo.trim() && branch.trim();

  const selectedLeft = useMemo(() => versions.find(v => v._id === leftId), [versions, leftId]);
  const selectedRight = useMemo(() => versions.find(v => v._id === rightId), [versions, rightId]);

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
    <div className={`min-h-screen py-10 px-4 ${theme === 'dark' ? 'bg-black text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Version Diff View</h1>
            <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
              Compare generated docs/diagrams between commits.
            </p>
          </div>
          <Link
            to="/dashboard"
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white border hover:bg-gray-100'} transition-colors`}
          >
            <ArrowLeftRight className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>

        <div className={`rounded-2xl border p-6 ${theme === 'dark' ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
            <select
              value={artifactType}
              onChange={(e) => setArtifactType(e.target.value as 'docs' | 'diagrams')}
              className={`px-4 py-2 rounded-lg border ${theme === 'dark' ? 'bg-black border-gray-700' : 'bg-white border-gray-300'}`}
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
                className={`px-4 py-2 rounded-lg border ${theme === 'dark' ? 'bg-black border-gray-700' : 'bg-white border-gray-300'}`}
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
                className={`px-4 py-2 rounded-lg border ${theme === 'dark' ? 'bg-black border-gray-700' : 'bg-white border-gray-300'}`}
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
                className={`px-4 py-2 rounded-lg border ${theme === 'dark' ? 'bg-black border-gray-700' : 'bg-white border-gray-300'}`}
              />
            </div>
          )}

          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={handleDiff}
              disabled={!leftId || !rightId || loadingDiff}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white transition-colors"
            >
              {loadingDiff ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitCompare className="w-4 h-4" />}
              Compare
            </button>
            {selectedLeft && selectedRight && (
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Left: {selectedLeft.commitSha.slice(0, 8)} vs Right: {selectedRight.commitSha.slice(0, 8)}
              </p>
            )}
          </div>

          {error && (
            <p className="mt-4 text-sm text-red-500">{error}</p>
          )}
        </div>

        {diffResult && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`rounded-2xl border p-6 ${theme === 'dark' ? 'bg-green-900/10 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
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

            <div className={`rounded-2xl border p-6 ${theme === 'dark' ? 'bg-red-900/10 border-red-500/30' : 'bg-red-50 border-red-200'}`}>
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
