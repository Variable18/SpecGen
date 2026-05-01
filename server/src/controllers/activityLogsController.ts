import { Request, Response } from "express";
import { clearActivityLogs, getActivityLogs, type ActivityLevel } from "../services/activityLogService";

function parseLevel(value: unknown): ActivityLevel | undefined {
  if (value === "info" || value === "success" || value === "warn" || value === "error") {
    return value;
  }
  return undefined;
}

export function listActivityLogs(req: Request, res: Response) {
  const traceId = typeof req.query.traceId === "string" ? req.query.traceId : undefined;
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const level = parseLevel(req.query.level);
  const limit = Number(req.query.limit);

  const logs = getActivityLogs({
    traceId,
    category,
    level,
    limit: Number.isFinite(limit) ? limit : undefined,
  });

  return res.json({
    ok: true,
    count: logs.length,
    logs,
  });
}

export function deleteActivityLogs(req: Request, res: Response) {
  const traceId = typeof req.query.traceId === "string" ? req.query.traceId : undefined;
  const deletedCount = clearActivityLogs(traceId);

  return res.json({
    ok: true,
    deletedCount,
    traceId: traceId || null,
  });
}
