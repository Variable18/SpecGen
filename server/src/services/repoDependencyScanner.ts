import fs from "fs";
import path from "path";
import util from "util";
import { exec as _exec } from "child_process";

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

export async function scanDependencies(repoPath: string) {
  const report: Record<string, any> = {};

  // Detect common manifests
  const pkgJsonPath = path.join(repoPath, "package.json");
  const requirementsPath = path.join(repoPath, "requirements.txt");
  const pyProjectPath = path.join(repoPath, "pyproject.toml");

  if (fs.existsSync(pkgJsonPath)) {
    report.type = "node";
    // npm outdated (using repoPath as cwd)
    const outdated = await runCommand(`npm outdated --json`, repoPath);
    report.outdated = { raw: outdated };
    if (outdated.ok && outdated.stdout) report.outdated.parsed = safeJsonParse(outdated.stdout) || {};

    const audit = await runCommand(`npm audit --json`, repoPath);
    report.audit = { raw: audit };
    if (audit.ok && audit.stdout) report.audit.parsed = safeJsonParse(audit.stdout) || {};

    try {
      const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));
      report.dependencies = pkg.dependencies || {};
      report.devDependencies = pkg.devDependencies || {};
    } catch (e) {
      // ignore
    }
  }

  if (fs.existsSync(requirementsPath)) {
    report.type = report.type || "python";
    const txt = fs.readFileSync(requirementsPath, "utf8");
    const pkgs = txt.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    report.requirements = pkgs;

    const pipAudit = await runCommand(`pip-audit -r requirements.txt -f json`, repoPath);
    report.pip_audit = pipAudit;
    if (pipAudit.ok && pipAudit.stdout) report.pip_audit.parsed = safeJsonParse(pipAudit.stdout) || {};
  }

  if (fs.existsSync(pyProjectPath)) {
    report.pyproject = fs.readFileSync(pyProjectPath, "utf8");
  }

  // Recursively search for nested manifests (monorepos)
  const manifests: string[] = [];
  function findManifests(dir: string, depth = 0) {
    if (depth > 4) return;
    try {
      const items = fs.readdirSync(dir);
      for (const it of items) {
        const full = path.join(dir, it);
        try {
          const st = fs.statSync(full);
          if (st.isDirectory()) {
            findManifests(full, depth + 1);
          } else if (it === "package.json" || it === "requirements.txt" || it === "pyproject.toml") {
            manifests.push(full);
          }
        } catch { }
      }
    } catch { }
  }

  findManifests(repoPath);
  report.manifests = manifests;

  return report;
}

export default { scanDependencies };
