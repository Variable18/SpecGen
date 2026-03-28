import { Router } from "express";
import { generateEndpointCatalog } from "../controllers/endpointCatalogController";

const router = Router();

// POST /api/endpoint-catalog
router.post("/", generateEndpointCatalog);

export default router;
