import { Router } from "express";
import {
  diffArtifactVersions,
  getArtifactVersion,
  listArtifactVersions,
} from "../controllers/versioningController";

const router = Router();

// GET /api/versions?owner=&repo=&branch=&artifactType=
router.get("/", listArtifactVersions);

// GET /api/versions/:id
router.get("/:id", getArtifactVersion);

// POST /api/versions/diff
router.post("/diff", diffArtifactVersions);

export default router;
