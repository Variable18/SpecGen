import { NextFunction, Request, Response } from "express";
import { createTraceId, logActivity } from "../services/activityLogService";

function pickLevel(statusCode: number): "success" | "warn" | "error" {
  if (statusCode >= 500) return "error";
  if (statusCode >= 400) return "warn";
  return "success";
}

export function requestTraceMiddleware(req: Request, res: Response, next: NextFunction) {
  const incoming = req.header("x-trace-id");
  const traceId = typeof incoming === "string" && incoming.trim() ? incoming.trim() : createTraceId();
  const startedAt = Date.now();

  (req as any).traceId = traceId;
  res.setHeader("x-trace-id", traceId);

  logActivity({
    traceId,
    level: "info",
    category: "http",
    method: req.method,
    path: req.originalUrl,
    message: `Request started: ${req.method} ${req.originalUrl}`,
  });

  res.on("finish", () => {
    const durationMs = Date.now() - startedAt;
    logActivity({
      traceId,
      level: pickLevel(res.statusCode),
      category: "http",
      method: req.method,
      path: req.originalUrl,
      message: `Request completed: ${req.method} ${req.originalUrl} (${res.statusCode})`,
      meta: {
        statusCode: res.statusCode,
        durationMs,
      },
    });
  });

  next();
}
