import { Request, Response } from "express";
import path from "path";
import fs from "fs";
import util from "util";
import { exec as _exec } from "child_process";
import { scanDependencies } from "../services/repoDependencyScanner";

const exec = util.promisify(_exec as any);

async function runCommand(cmd: string, cwd: string) {
  try {
    const { stdout, stderr } = await exec(cmd, { cwd, timeout: 1000 * 60 * 2 });
    return { ok: true, stdout: stdout?.toString() || "", stderr: stderr?.toString() || "" };
  } catch (err: any) {
    return { ok: false, error: err?.message || String(err), stdout: err?.stdout || "", stderr: err?.stderr || "" };
  }
}

function safeJsonParse(input: string) {
  try {
    return JSON.parse(input);
  } catch (_) {
    return null;
  }
}

export async function dependencyCheck(req: Request, res: Response) {
  const repoRoot = path.resolve(__dirname, "../../..");

  // If a target repo URL is provided, clone it to a temp dir and scan that repo specifically
  const targetUrl = (req.query.url as string) || (req.body && (req.body.url as string));
  const branch = (req.query.branch as string) || (req.body && (req.body.branch as string)) || "main";

  if (targetUrl) {
    const repoName = targetUrl.split("/").pop()?.replace(/\.git$/, "") || `repo-${Date.now()}`;
    const tempDir = path.join(__dirname, "../../tmp", `${repoName}-${Date.now()}`);
    try {
      fs.mkdirSync(tempDir, { recursive: true });
      const branchFlag = branch ? `-b ${branch}` : "";
      await runCommand(`git clone --depth=1 ${branchFlag} ${targetUrl} "${tempDir}"`, repoRoot);

      const report = await scanDependencies(tempDir);
      try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
      return res.json({ generatedAt: new Date().toISOString(), report });
    } catch (err: any) {
      try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
      return res.status(500).json({ ok: false, reason: err?.message || String(err) });
    }
  }

  // Fallback: scan the local workspace (client/server/services)
  const targets = [
    { name: "client", dir: path.join(repoRoot, "client") },
    { name: "server", dir: path.join(repoRoot, "server") },
    { name: "services", dir: path.join(repoRoot, "services") },
  ];

  const report: Record<string, any> = {};

  for (const t of targets) {
    const exists = fs.existsSync(t.dir);
    report[t.name] = { exists };
    if (!exists) continue;

    // Node projects: package.json exists
    const pkgJson = path.join(t.dir, "package.json");
    if (fs.existsSync(pkgJson)) {
      report[t.name].type = "node";
      // npm outdated
      const outdatedCmd = `npm --prefix "${t.dir}" outdated --json`;
      const outdated = await runCommand(outdatedCmd, repoRoot);
      report[t.name].outdated = { raw: outdated };
      if (outdated.ok && outdated.stdout) {
        report[t.name].outdated.parsed = safeJsonParse(outdated.stdout) || {};
      }

      // npm audit (may require network and supported registry)
      const auditCmd = `npm --prefix "${t.dir}" audit --json`;
      const audit = await runCommand(auditCmd, repoRoot);
      report[t.name].audit = { raw: audit };
      if (audit.ok && audit.stdout) {
        report[t.name].audit.parsed = safeJsonParse(audit.stdout) || {};
      }
      continue;
    }

    // Python service: requirements.txt
    const reqFile = path.join(t.dir, "requirements.txt");
    if (fs.existsSync(reqFile)) {
      report[t.name].type = "python";
      const txt = fs.readFileSync(reqFile, "utf8");
      const pkgs = txt
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#"));
      report[t.name].requirements = pkgs;

      // try pip-audit if available
      const pipAuditCmd = `pip-audit -r "${reqFile}" -f json`;
      const pipAudit = await runCommand(pipAuditCmd, t.dir);
      report[t.name].pip_audit = pipAudit;
      if (pipAudit.ok && pipAudit.stdout) {
        report[t.name].pip_audit.parsed = safeJsonParse(pipAudit.stdout) || {};
      }
      continue;
    }

    report[t.name].note = "no recognized manifest found";
  }

  res.json({ generatedAt: new Date().toISOString(), report });
}

export default dependencyCheck;
