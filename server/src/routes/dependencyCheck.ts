import express from "express";
import { dependencyCheck } from "../controllers/dependencyCheckController";

const router = express.Router();

router.get("/", dependencyCheck);

export default router;
