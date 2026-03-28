import { Router } from "express";
import express from "express";
import { handleGithubWebhook } from "../controllers/webhookController";

const router = Router();

// POST /api/webhooks/github
router.post("/github", express.raw({ type: "application/json" }), handleGithubWebhook);

export default router;
