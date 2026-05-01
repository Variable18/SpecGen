export type ActivityLevel = "info" | "success" | "warn" | "error";

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  level: ActivityLevel;
  category: string;
  message: string;
  traceId: string;
  method?: string;
  path?: string;
  meta?: Record<string, unknown>;
}

const ACTIVE_TRACE_KEY = "specgen_active_trace_id";

function generateTraceId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getActiveTraceId(): string {
  const existing = sessionStorage.getItem(ACTIVE_TRACE_KEY);
  if (existing) {
    return existing;
  }
  const traceId = generateTraceId();
  sessionStorage.setItem(ACTIVE_TRACE_KEY, traceId);
  return traceId;
}

export function startNewTraceId(): string {
  const traceId = generateTraceId();
  sessionStorage.setItem(ACTIVE_TRACE_KEY, traceId);
  return traceId;
}

export function setActiveTraceId(traceId: string) {
  if (traceId.trim()) {
    sessionStorage.setItem(ACTIVE_TRACE_KEY, traceId.trim());
  }
}

export function withTraceHeaders(headers: HeadersInit = {}): HeadersInit {
  const traceId = getActiveTraceId();
  return {
    ...headers,
    "x-trace-id": traceId,
  };
}

export const activityLogService = {
  getActiveTraceId,
  startNewTraceId,
  setActiveTraceId,

  async list(params?: {
    traceId?: string;
    level?: ActivityLevel;
    category?: string;
    limit?: number;
  }) {
    const query = new URLSearchParams();
    if (params?.traceId) query.set("traceId", params.traceId);
    if (params?.level) query.set("level", params.level);
    if (params?.category) query.set("category", params.category);
    if (typeof params?.limit === "number") query.set("limit", String(params.limit));

    const response = await fetch(`/api/activity-logs?${query.toString()}`, {
      headers: withTraceHeaders(),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.reason || error.error || "Failed to fetch activity logs");
    }

    const data = await response.json();
    return data as { ok: boolean; count: number; logs: ActivityLogEntry[] };
  },

  async clear(traceId?: string) {
    const query = new URLSearchParams();
    if (traceId) query.set("traceId", traceId);

    const response = await fetch(`/api/activity-logs?${query.toString()}`, {
      method: "DELETE",
      headers: withTraceHeaders(),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.reason || error.error || "Failed to clear activity logs");
    }

    return (await response.json()) as { ok: boolean; deletedCount: number; traceId: string | null };
  },
};
