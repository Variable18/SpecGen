import { Request, Response } from "express";
import { ArtifactVersion } from "../models/ArtifactVersion";
import { logActivity } from "../services/activityLogService";

function toTextPayload(version: any, section?: string): string {
  const payload = (version?.payload || {}) as Record<string, any>;

  if (version?.artifactType === "docs") {
    if (section && typeof payload[section] === "string") {
      return payload[section];
    }
    return [
      payload.requirements || "",
      payload.design || "",
      payload.testPlan || "",
      payload.deployment || "",
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  if (version?.artifactType === "diagrams") {
    if (section && payload.diagrams && typeof payload.diagrams[section] === "string") {
      return payload.diagrams[section];
    }

    if (payload.diagrams && typeof payload.diagrams === "object") {
      return Object.entries(payload.diagrams)
        .map(([name, content]) => `## ${name}\n${String(content || "")}`)
        .join("\n\n");
    }

    return String(payload.diagram || "");
  }

  return JSON.stringify(payload, null, 2);
}

function lineDiff(leftText: string, rightText: string) {
  const leftLines = leftText.split(/\r?\n/);
  const rightLines = rightText.split(/\r?\n/);

  const leftSet = new Set(leftLines);
  const rightSet = new Set(rightLines);

  const added = rightLines.filter((line) => line.trim() && !leftSet.has(line));
  const removed = leftLines.filter((line) => line.trim() && !rightSet.has(line));

  return {
    addedCount: added.length,
    removedCount: removed.length,
    addedPreview: added.slice(0, 30),
    removedPreview: removed.slice(0, 30),
    unchangedEstimate: rightLines.length - added.length,
  };
}

export async function listArtifactVersions(req: Request, res: Response) {
  const traceId = (req as any).traceId || "unknown-trace";
  try {
    const { owner, repo, branch, artifactType, limit } = req.query;

    if (!owner || !repo) {
      return res.status(400).json({
        ok: false,
        reason: "Missing required query params: owner, repo",
      });
    }

    const query: Record<string, unknown> = {
      owner: String(owner),
      repo: String(repo),
    };

    if (branch) query.branch = String(branch);
    if (artifactType) query.artifactType = String(artifactType);

    const max = Math.min(Number(limit) || 20, 100);

    const versions = await ArtifactVersion.find(query)
      .select("owner repo branch commitSha artifactType source createdAt")
      .sort({ createdAt: -1 })
      .limit(max);

    logActivity({
      traceId,
      level: "success",
      category: "versioning",
      method: req.method,
      path: req.originalUrl,
      message: "Artifact versions loaded",
      meta: { count: versions.length, owner: query.owner, repo: query.repo, branch: query.branch, artifactType: query.artifactType },
    });

    return res.json({
      ok: true,
      count: versions.length,
      versions,
    });
  } catch (error) {
    console.error("List versions error:", error);
    return res.status(500).json({ ok: false, reason: "Failed to list versions" });
  }
}

export async function getArtifactVersion(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const version = await ArtifactVersion.findById(id);

    if (!version) {
      return res.status(404).json({ ok: false, reason: "Version not found" });
    }

    return res.json({ ok: true, version });
  } catch (error) {
    console.error("Get version error:", error);
    return res.status(500).json({ ok: false, reason: "Failed to fetch version" });
  }
}

export async function getArtifactDependencyReport(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const version = await ArtifactVersion.findById(id);
    if (!version) return res.status(404).json({ ok: false, reason: "Version not found" });

    const report = version.payload?.dependencyReport || null;
    if (!report) return res.status(404).json({ ok: false, reason: "Dependency report not found for this version" });

    return res.json({ ok: true, dependencyReport: report });
  } catch (error) {
    console.error("Get dependency report error:", error);
    return res.status(500).json({ ok: false, reason: "Failed to fetch dependency report" });
  }
}

export async function diffArtifactVersions(req: Request, res: Response) {
  const traceId = (req as any).traceId || "unknown-trace";
  try {
    const { leftId, rightId, section } = req.body as {
      leftId?: string;
      rightId?: string;
      section?: string;
    };

    if (!leftId || !rightId) {
      return res.status(400).json({
        ok: false,
        reason: "Missing required body fields: leftId, rightId",
      });
    }

    const [leftVersion, rightVersion] = await Promise.all([
      ArtifactVersion.findById(leftId),
      ArtifactVersion.findById(rightId),
    ]);

    if (!leftVersion || !rightVersion) {
      return res.status(404).json({ ok: false, reason: "One or both versions not found" });
    }

    if (leftVersion.artifactType !== rightVersion.artifactType) {
      return res.status(400).json({
        ok: false,
        reason: "Both versions must be the same artifactType",
      });
    }

    const leftText = toTextPayload(leftVersion, section);
    const rightText = toTextPayload(rightVersion, section);
    const diff = lineDiff(leftText, rightText);

    logActivity({
      traceId,
      level: "success",
      category: "versioning",
      method: req.method,
      path: req.originalUrl,
      message: "Artifact version diff computed",
      meta: {
        leftId,
        rightId,
        artifactType: leftVersion.artifactType,
        section: section || null,
        addedCount: diff.addedCount,
        removedCount: diff.removedCount,
      },
    });

    return res.json({
      ok: true,
      artifactType: leftVersion.artifactType,
      section: section || null,
      left: {
        id: leftVersion._id,
        commitSha: leftVersion.commitSha,
        createdAt: leftVersion.createdAt,
      },
      right: {
        id: rightVersion._id,
        commitSha: rightVersion.commitSha,
        createdAt: rightVersion.createdAt,
      },
      diff,
    });
  } catch (error) {
    console.error("Diff versions error:", error);
    return res.status(500).json({ ok: false, reason: "Failed to diff versions" });
  }
}
