import { Router } from "express";
import {
  diffArtifactVersions,
  getArtifactVersion,
  listArtifactVersions,
  getArtifactDependencyReport,
} from "../controllers/versioningController";

const router = Router();

// GET /api/versions?owner=&repo=&branch=&artifactType=
router.get("/", listArtifactVersions);

// GET /api/versions/:id
router.get("/:id", getArtifactVersion);

// GET /api/versions/:id/dependency-report
router.get("/:id/dependency-report", getArtifactDependencyReport);

// POST /api/versions/diff
router.post("/diff", diffArtifactVersions);

export default router;
