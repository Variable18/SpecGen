import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, RefreshCcw, Trash2, Filter, Copy } from "lucide-react";
import { activityLogService, type ActivityLogEntry, type ActivityLevel } from "../services/activityLogService";

const levelBadgeClasses: Record<ActivityLevel, string> = {
  info: "bg-blue-500/20 text-blue-500 border-blue-500/30",
  success: "bg-green-500/20 text-green-500 border-green-500/30",
  warn: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30",
  error: "bg-red-500/20 text-red-500 border-red-500/30",
};

export function ActivityLogs() {
  const [traceId, setTraceId] = useState(activityLogService.getActiveTraceId());
  const [level, setLevel] = useState<"" | ActivityLevel>("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(200);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);

  const categories = useMemo(
    () => Array.from(new Set(logs.map((l) => l.category))).sort(),
    [logs]
  );

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await activityLogService.list({
        traceId: traceId.trim() || undefined,
        level: level || undefined,
        category: category || undefined,
        limit,
      });
      setLogs(data.logs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => {
      fetchLogs();
    }, 3000);
    return () => window.clearInterval(id);
  }, [autoRefresh, traceId, level, category, limit]);

  const handleApplyFilters = () => {
    if (traceId.trim()) {
      activityLogService.setActiveTraceId(traceId.trim());
    }
    fetchLogs();
  };

  const handleClear = async () => {
    setClearing(true);
    setError(null);
    try {
      await activityLogService.clear(traceId.trim() || undefined);
      await fetchLogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to clear logs");
    } finally {
      setClearing(false);
    }
  };

  const copyTraceId = async () => {
    if (!traceId.trim()) return;
    await navigator.clipboard.writeText(traceId.trim());
  };

  return (
    <div className="min-h-screen py-10 px-4 bg-black text-white">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Activity className="w-7 h-7 text-purple-500" />
              Activity Logs
            </h1>
            <p className="text-gray-400 mt-1">
              Live timeline of repository validation, generation, versioning, and quality checks.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700"
            >
              Dashboard
            </Link>
            <button
              onClick={fetchLogs}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white"
            >
              <RefreshCcw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="rounded-2xl border p-5 bg-gray-900/50 border-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="md:col-span-2">
              <label className="text-xs uppercase tracking-wide text-gray-500">Trace ID</label>
              <div className="mt-1 flex gap-2">
                <input
                  value={traceId}
                  onChange={(e) => setTraceId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border bg-black border-gray-700"
                  placeholder="trace id"
                />
                <button onClick={copyTraceId} className="px-3 rounded-lg border border-gray-500/40">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-wide text-gray-500">Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as "" | ActivityLevel)}
                className="mt-1 w-full px-3 py-2 rounded-lg border bg-black border-gray-700"
              >
                <option value="">All</option>
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warn">Warn</option>
                <option value="error">Error</option>
              </select>
            </div>

            <div>
              <label className="text-xs uppercase tracking-wide text-gray-500">Category</label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                list="log-categories"
                className="mt-1 w-full px-3 py-2 rounded-lg border bg-black border-gray-700"
                placeholder="validation, docs..."
              />
              <datalist id="log-categories">
                {categories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="text-xs uppercase tracking-wide text-gray-500">Limit</label>
              <input
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value) || 200)}
                type="number"
                min={1}
                max={1000}
                className="mt-1 w-full px-3 py-2 rounded-lg border bg-black border-gray-700"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={handleApplyFilters}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white"
            >
              <Filter className="w-4 h-4" />
              Apply Filters
            </button>

            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
              Auto refresh every 3s
            </label>

            <button
              onClick={handleClear}
              disabled={clearing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white"
            >
              <Trash2 className="w-4 h-4" />
              {clearing ? "Clearing..." : "Clear Logs"}
            </button>
          </div>

          {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
        </div>

        <div className="rounded-2xl border bg-gray-900/40 border-gray-800">
          <div className="px-5 py-4 border-b border-gray-500/20 flex items-center justify-between">
            <h2 className="font-semibold">Timeline</h2>
            <span className="text-sm text-gray-500">{logs.length} entries</span>
          </div>

          <div className="max-h-[65vh] overflow-y-auto px-5 py-4 space-y-3">
            {logs.length === 0 ? (
              <p className="text-sm text-gray-500">No logs found. Run validation/generation and refresh.</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="rounded-xl border p-4 border-gray-800 bg-black/30">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full border ${levelBadgeClasses[log.level]}`}>
                        {log.level.toUpperCase()}
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full border border-gray-500/30 text-gray-500">
                        {log.category}
                      </span>
                      <span className="text-xs text-gray-500">{log.method || "-"} {log.path || ""}</span>
                    </div>
                    <span className="text-xs text-gray-500">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="mt-2 text-sm font-medium">{log.message}</p>
                  {log.meta && (
                    <pre className="mt-2 text-xs rounded-lg p-2 overflow-x-auto bg-black/50">
                      {JSON.stringify(log.meta, null, 2)}
                    </pre>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
