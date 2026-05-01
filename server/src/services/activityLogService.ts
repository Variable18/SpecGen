import crypto from "crypto";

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

interface LogQuery {
  traceId?: string;
  level?: ActivityLevel;
  category?: string;
  limit?: number;
}

const MAX_LOGS = 3000;
const activityLogs: ActivityLogEntry[] = [];

export function createTraceId(): string {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function logActivity(input: Omit<ActivityLogEntry, "id" | "timestamp">): ActivityLogEntry {
  const entry: ActivityLogEntry = {
    id: createTraceId(),
    timestamp: new Date().toISOString(),
    ...input,
  };

  activityLogs.push(entry);
  if (activityLogs.length > MAX_LOGS) {
    activityLogs.splice(0, activityLogs.length - MAX_LOGS);
  }

  return entry;
}

export function getActivityLogs(query: LogQuery = {}): ActivityLogEntry[] {
  const filtered = activityLogs.filter((log) => {
    if (query.traceId && log.traceId !== query.traceId) return false;
    if (query.level && log.level !== query.level) return false;
    if (query.category && log.category !== query.category) return false;
    return true;
  });

  const max = Math.min(Math.max(query.limit || 200, 1), 1000);
  return filtered.slice(-max).reverse();
}

export function clearActivityLogs(traceId?: string): number {
  if (!traceId) {
    const count = activityLogs.length;
    activityLogs.length = 0;
    return count;
  }

  const before = activityLogs.length;
  const remaining = activityLogs.filter((log) => log.traceId !== traceId);
  activityLogs.length = 0;
  activityLogs.push(...remaining);
  return before - remaining.length;
}
