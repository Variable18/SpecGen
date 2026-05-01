import { Request, Response } from "express";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import { logActivity } from "../services/activityLogService";

const execAsync = promisify(exec);

interface RepoInput {
  owner: string;
  repo: string;
  url: string;
  branch: string;
}

function parseRepoInput(body: any): RepoInput | null {
  if (body?.url && typeof body.url === "string") {
    const match = body.url.match(/github\.com[:/]([^/]+)\/([^/.]+)/);
    if (!match?.[1] || !match?.[2]) return null;
    return {
      owner: match[1],
      repo: match[2],
      url: body.url,
      branch: typeof body.branch === "string" ? body.branch : "main",
    };
  }

  if (typeof body?.owner === "string" && typeof body?.repo === "string") {
    return {
      owner: body.owner,
      repo: body.repo,
      url: `https://github.com/${body.owner}/${body.repo}`,
      branch: typeof body?.branch === "string" ? body.branch : "main",
    };
  }

  return null;
}

function scanRepository(repoPath: string) {
  const files: string[] = [];

  const walk = (dir: string) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const lower = entry.name.toLowerCase();

      if (["node_modules", ".git", "dist", "build", ".next", "coverage"].includes(lower)) {
        continue;
      }

      if (entry.isDirectory()) {
        walk(full);
      } else {
        files.push(path.relative(repoPath, full).replace(/\\/g, "/"));
      }
    }
  };

  walk(repoPath);
  return files;
}

function startsWithAny(value: string, prefixes: string[]) {
  return prefixes.some((prefix) => value.startsWith(prefix));
}

function includesAny(value: string, parts: string[]) {
  return parts.some((part) => value.includes(part));
}

export async function evaluateQualityGates(req: Request, res: Response) {
  const traceId = (req as any).traceId || "unknown-trace";
  const parsed = parseRepoInput(req.body || {});

  logActivity({
    traceId,
    level: "info",
    category: "quality-gates",
    method: req.method,
    path: req.originalUrl,
    message: "Quality gates evaluation started",
  });

  if (!parsed) {
    return res.status(400).json({
      ok: false,
      reason: "Provide either {url, branch?} or {owner, repo, branch?}",
    });
  }

  logActivity({
    traceId,
    level: "info",
    category: "quality-gates",
    method: req.method,
    path: req.originalUrl,
    message: `Quality gates target parsed: ${parsed.owner}/${parsed.repo}`,
    meta: { owner: parsed.owner, repo: parsed.repo, branch: parsed.branch },
  });

  const tmpDir = path.join(__dirname, "../../tmp", `quality-gates-${parsed.repo}-${Date.now()}`);

  try {
    fs.mkdirSync(tmpDir, { recursive: true });
    await execAsync(`git clone --depth=1 -b ${parsed.branch} ${parsed.url} ${tmpDir}`);

    const files = scanRepository(tmpDir);

    const hasReadme = files.some((f) => f.toLowerCase() === "readme.md");
    const hasDocs = files.some((f) => startsWithAny(f.toLowerCase(), ["docs/", "documentation/"]));
    const hasTests = files.some((f) => includesAny(f.toLowerCase(), ["/test", ".test.", ".spec.", "tests/"]));
    const hasCi = files.some((f) => includesAny(f.toLowerCase(), [".github/workflows", ".gitlab-ci.yml", "jenkinsfile"]));
    const hasLint = files.some((f) => includesAny(f.toLowerCase(), [".eslintrc", "eslint.config", ".pylintrc", "ruff.toml", "biome.json"]));
    const hasSecurity = files.some((f) => includesAny(f.toLowerCase(), ["dependabot", "codeql", "snyk", "trivy", "bandit", "semgrep", "gitleaks"]));
    const hasContainer = files.some((f) => includesAny(f.toLowerCase(), ["dockerfile", "docker-compose"]));

    const routeLike = files.filter((f) => includesAny(f.toLowerCase(), ["route", "controller", "api/"])).length;
    const architectureDriftRisk = routeLike > 0 && !hasDocs ? "medium" : "low";

    const coverageScore = hasTests ? 75 : 20;
    const lintScore = hasLint ? 90 : 30;
    const securityScore = hasSecurity ? 85 : 40;
    const ciScore = hasCi ? 90 : 35;
    const docsScore = hasReadme ? (hasDocs ? 90 : 70) : 25;
    const architectureScore = architectureDriftRisk === "low" ? 85 : 55;

    const readinessScore = Math.round(
      (coverageScore + lintScore + securityScore + ciScore + docsScore + architectureScore) / 6
    );

    const suggestions: string[] = [];
    if (!hasTests) suggestions.push("Add unit/integration tests and enforce minimum coverage.");
    if (!hasLint) suggestions.push("Add lint rules (eslint/ruff/pylint) and run in CI.");
    if (!hasSecurity) suggestions.push("Enable dependency and static analysis scanning (Dependabot/CodeQL/Snyk).");
    if (!hasCi) suggestions.push("Add CI workflow for build, test, and lint checks.");
    if (!hasDocs) suggestions.push("Add architecture docs to reduce drift risk.");

    fs.rmSync(tmpDir, { recursive: true, force: true });

    logActivity({
      traceId,
      level: "success",
      category: "quality-gates",
      method: req.method,
      path: req.originalUrl,
      message: "Quality gates evaluation completed",
      meta: { readinessScore, hasTests, hasLint, hasSecurity, hasCi, hasDocs, hasContainer },
    });

    return res.json({
      ok: true,
      owner: parsed.owner,
      repo: parsed.repo,
      branch: parsed.branch,
      readinessScore,
      qualityGates: {
        coverage: { score: coverageScore, passed: hasTests },
        lint: { score: lintScore, passed: hasLint },
        security: { score: securityScore, passed: hasSecurity },
        ci: { score: ciScore, passed: hasCi },
        documentation: { score: docsScore, passed: hasReadme },
        architectureDrift: { score: architectureScore, risk: architectureDriftRisk },
      },
      suggestions,
    });
  } catch (error: any) {
    logActivity({
      traceId,
      level: "error",
      category: "quality-gates",
      method: req.method,
      path: req.originalUrl,
      message: "Quality gates evaluation failed",
      meta: { error: error.message || "Unknown error" },
    });
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
    console.error("Quality gates error:", error);
    return res.status(500).json({ ok: false, reason: error.message || "Failed to evaluate quality gates" });
  }
}
