import { Request, Response } from "express";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";

const execAsync = promisify(exec);

interface EndpointRecord {
  method: string;
  path: string;
  file: string;
}

function parseRepoInput(input: { url?: string; owner?: string; repo?: string; branch?: string }) {
  const { url, owner, repo, branch } = input;

  if (url && typeof url === "string") {
    const match = url.match(/github\.com[:/]([^/]+)\/([^/.]+)/);
    if (match?.[1] && match?.[2]) {
      return {
        owner: match[1],
        repo: match[2],
        url,
        branch: branch || "main",
      };
    }
  }

  if (owner && repo) {
    return {
      owner,
      repo,
      url: `https://github.com/${owner}/${repo}`,
      branch: branch || "main",
    };
  }

  return null;
}

function extractAPIEndpoints(content: string, fileName: string): EndpointRecord[] {
  const endpoints: EndpointRecord[] = [];
  let match: RegExpExecArray | null;

  const expressPattern = /router\.(get|post|put|delete|patch)\(['"]([^'\"]+)['"]/gi;
  while ((match = expressPattern.exec(content)) !== null) {
    endpoints.push({ method: match[1].toUpperCase(), path: match[2], file: fileName });
  }

  const appPattern = /app\.(get|post|put|delete|patch)\(['"]([^'\"]+)['"]/gi;
  while ((match = appPattern.exec(content)) !== null) {
    endpoints.push({ method: match[1].toUpperCase(), path: match[2], file: fileName });
  }

  const fastapiPattern = /@app\.(get|post|put|delete|patch)\(['"]([^'\"]+)['"]/gi;
  while ((match = fastapiPattern.exec(content)) !== null) {
    endpoints.push({ method: match[1].toUpperCase(), path: match[2], file: fileName });
  }

  const flaskPattern = /@app\.route\(['"]([^'\"]+)['"].*methods=\[['"](\w+)['"]\]/gi;
  while ((match = flaskPattern.exec(content)) !== null) {
    endpoints.push({ method: match[2].toUpperCase(), path: match[1], file: fileName });
  }

  return endpoints;
}

function buildOpenApiSpec(owner: string, repo: string, branch: string, endpoints: EndpointRecord[]) {
  const paths: Record<string, Record<string, any>> = {};

  for (const endpoint of endpoints) {
    const urlPath = endpoint.path || "/";
    const method = endpoint.method.toLowerCase();
    if (!paths[urlPath]) paths[urlPath] = {};
    paths[urlPath][method] = {
      summary: `${endpoint.method} ${endpoint.path}`,
      description: `Detected from ${endpoint.file}`,
      responses: {
        "200": { description: "Success" },
      },
    };
  }

  return {
    openapi: "3.0.3",
    info: {
      title: `${owner}/${repo} Endpoint Catalog`,
      version: branch,
      description: "Auto-generated from repository route scanning",
    },
    servers: [{ url: "http://localhost:3000" }],
    paths,
  };
}

function openApiToYaml(spec: any): string {
  const lines: string[] = [];
  lines.push(`openapi: ${spec.openapi}`);
  lines.push("info:");
  lines.push(`  title: \"${spec.info.title}\"`);
  lines.push(`  version: \"${spec.info.version}\"`);
  lines.push(`  description: \"${spec.info.description}\"`);
  lines.push("servers:");
  lines.push("  - url: \"http://localhost:3000\"");
  lines.push("paths:");

  const pathEntries = Object.entries(spec.paths as Record<string, any>);
  for (const [pathKey, methods] of pathEntries) {
    lines.push(`  \"${pathKey}\":`);
    for (const [method, operation] of Object.entries(methods as Record<string, any>)) {
      lines.push(`    ${method}:`);
      lines.push(`      summary: \"${String((operation as any).summary).replace(/\"/g, "'")}\"`);
      lines.push(`      description: \"${String((operation as any).description).replace(/\"/g, "'")}\"`);
      lines.push("      responses:");
      lines.push("        '200':");
      lines.push("          description: \"Success\"");
    }
  }

  return lines.join("\n");
}

function collectCodeFiles(repoPath: string): string[] {
  const results: string[] = [];

  const scan = (dir: string) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const lower = entry.name.toLowerCase();
      if (["node_modules", ".git", "dist", "build", ".next"].includes(lower)) continue;

      if (entry.isDirectory()) {
        scan(fullPath);
        continue;
      }

      const ext = path.extname(entry.name).toLowerCase();
      if ([".ts", ".tsx", ".js", ".jsx", ".py", ".java"].includes(ext)) {
        results.push(fullPath);
      }
    }
  };

  scan(repoPath);
  return results;
}

export async function generateEndpointCatalog(req: Request, res: Response) {
  const parsed = parseRepoInput(req.body || {});
  const q = typeof req.body?.q === "string" ? req.body.q.toLowerCase() : "";
  const format = req.body?.format === "yaml" ? "yaml" : "json";
  const download = Boolean(req.body?.download);

  if (!parsed) {
    return res.status(400).json({
      ok: false,
      reason: "Provide either {url, branch?} or {owner, repo, branch?}",
    });
  }

  const repoName = parsed.repo;
  const tmpDir = path.join(__dirname, "../../tmp", `endpoint-catalog-${repoName}-${Date.now()}`);

  try {
    fs.mkdirSync(tmpDir, { recursive: true });
    await execAsync(`git clone --depth=1 -b ${parsed.branch} ${parsed.url} ${tmpDir}`);

    const codeFiles = collectCodeFiles(tmpDir);
    const endpoints: EndpointRecord[] = [];

    for (const filePath of codeFiles) {
      const rel = path.relative(tmpDir, filePath);
      const lowered = rel.toLowerCase();
      if (!lowered.includes("route") && !lowered.includes("controller") && !lowered.includes("server") && !lowered.includes("app")) {
        continue;
      }

      const content = fs.readFileSync(filePath, "utf-8");
      endpoints.push(...extractAPIEndpoints(content, rel));
    }

    const unique = Array.from(
      new Map(
        endpoints.map((e) => [`${e.method}:${e.path}:${e.file}`, e])
      ).values()
    );

    const filtered = q
      ? unique.filter((e) =>
          `${e.method} ${e.path} ${e.file}`.toLowerCase().includes(q)
        )
      : unique;

    const openapi = buildOpenApiSpec(parsed.owner, parsed.repo, parsed.branch, filtered);
    const openapiYaml = openApiToYaml(openapi);

    fs.rmSync(tmpDir, { recursive: true, force: true });

    if (download) {
      if (format === "yaml") {
        res.setHeader("Content-Type", "application/x-yaml; charset=utf-8");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename=\"${parsed.repo}-${parsed.branch}-openapi.yaml\"`
        );
        return res.status(200).send(openapiYaml);
      }

      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=\"${parsed.repo}-${parsed.branch}-openapi.json\"`
      );
      return res.status(200).json(openapi);
    }

    return res.json({
      ok: true,
      owner: parsed.owner,
      repo: parsed.repo,
      branch: parsed.branch,
      count: filtered.length,
      endpoints: filtered,
      openapi,
      openapiYaml,
    });
  } catch (error: any) {
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
    console.error("Endpoint catalog error:", error);
    return res.status(500).json({ ok: false, reason: error.message || "Failed to build endpoint catalog" });
  }
}
