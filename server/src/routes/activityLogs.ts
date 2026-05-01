import { Router } from "express";
import { deleteActivityLogs, listActivityLogs } from "../controllers/activityLogsController";

const router = Router();

// GET /api/activity-logs?traceId=&level=&category=&limit=
router.get("/", listActivityLogs);

// DELETE /api/activity-logs?traceId=
router.delete("/", deleteActivityLogs);

export default router;
