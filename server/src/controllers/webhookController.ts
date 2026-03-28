import crypto from "crypto";
import { Request, Response } from "express";

function verifyGithubSignature(rawBody: Buffer, signatureHeader: string, secret: string): boolean {
  const expected = `sha256=${crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex")}`;

  const sigBuf = Buffer.from(signatureHeader);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

async function triggerAutoSync(payload: any): Promise<void> {
  const repository = payload?.repository;
  const owner = repository?.owner?.login;
  const repo = repository?.name;
  const branchRef = payload?.ref || "";
  const branch = branchRef.replace("refs/heads/", "") || repository?.default_branch || "main";

  if (!owner || !repo) {
    throw new Error("Invalid webhook payload: missing repository owner/name");
  }

  const url = repository?.html_url || `https://github.com/${owner}/${repo}`;
  const baseUrl = process.env.INTERNAL_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;

  await Promise.allSettled([
    fetch(`${baseUrl}/api/generate-docs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, branch }),
    }),
    fetch(`${baseUrl}/api/generate-diagram`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ owner, repo, branch }),
    }),
  ]);
}

export async function handleGithubWebhook(req: Request, res: Response) {
  try {
    const event = req.header("x-github-event");
    const deliveryId = req.header("x-github-delivery");
    const signature = req.header("x-hub-signature-256") || "";

    if (event !== "push") {
      return res.status(200).json({ ok: true, ignored: true, reason: "Only push event is handled" });
    }

    const rawBody = req.body as Buffer;
    const secret = process.env.GITHUB_WEBHOOK_SECRET;

    if (secret) {
      if (!signature) {
        return res.status(401).json({ ok: false, reason: "Missing webhook signature" });
      }
      const valid = verifyGithubSignature(rawBody, signature, secret);
      if (!valid) {
        return res.status(401).json({ ok: false, reason: "Invalid webhook signature" });
      }
    }

    const payloadText = rawBody.toString("utf-8");
    const payload = JSON.parse(payloadText);

    setImmediate(() => {
      triggerAutoSync(payload).catch((err) => {
        console.error("Auto-sync webhook job failed:", err);
      });
    });

    return res.status(202).json({
      ok: true,
      accepted: true,
      deliveryId: deliveryId || null,
      message: "Webhook accepted. Regeneration job started.",
    });
  } catch (error: any) {
    console.error("Webhook processing error:", error);
    return res.status(500).json({ ok: false, reason: error.message || "Webhook processing failed" });
  }
}
