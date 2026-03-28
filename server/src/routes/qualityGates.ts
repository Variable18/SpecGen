import { Router } from "express";
import { evaluateQualityGates } from "../controllers/qualityGatesController";

const router = Router();

// POST /api/quality-gates
router.post("/", evaluateQualityGates);

export default router;
