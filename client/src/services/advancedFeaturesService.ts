import { withTraceHeaders } from './activityLogService';

interface RepoInput {
  owner: string;
  repo: string;
  branch: string;
}

export interface VersionItem {
  _id: string;
  owner: string;
  repo: string;
  branch: string;
  commitSha: string;
  artifactType: 'docs' | 'diagrams';
  source: string;
  createdAt: string;
}

export interface VersionDiffResponse {
  ok: boolean;
  artifactType: 'docs' | 'diagrams';
  section: string | null;
  left: { id: string; commitSha: string; createdAt: string };
  right: { id: string; commitSha: string; createdAt: string };
  diff: {
    addedCount: number;
    removedCount: number;
    addedPreview: string[];
    removedPreview: string[];
    unchangedEstimate: number;
  };
}

export interface QualityGatesResponse {
  ok: boolean;
  owner: string;
  repo: string;
  branch: string;
  readinessScore: number;
  qualityGates: {
    coverage: { score: number; passed: boolean };
    lint: { score: number; passed: boolean };
    security: { score: number; passed: boolean };
    ci: { score: number; passed: boolean };
    documentation: { score: number; passed: boolean };
    architectureDrift: { score: number; risk: string };
  };
  suggestions: string[];
}

async function parseError(response: Response, fallback: string): Promise<never> {
  const error = await response.json().catch(() => ({}));
  throw new Error(error.reason || error.error || fallback);
}

export const advancedFeaturesService = {
  async listVersions(params: RepoInput & { artifactType: 'docs' | 'diagrams' }) {
    const query = new URLSearchParams({
      owner: params.owner,
      repo: params.repo,
      branch: params.branch,
      artifactType: params.artifactType,
      limit: '50',
    });

    const response = await fetch(`/api/versions?${query.toString()}`, {
      headers: withTraceHeaders(),
    });
    if (!response.ok) {
      return parseError(response, 'Failed to list versions');
    }
    const data = await response.json();
    return data as { ok: boolean; count: number; versions: VersionItem[] };
  },

  async diffVersions(payload: { leftId: string; rightId: string; section?: string }) {
    const response = await fetch('/api/versions/diff', {
      method: 'POST',
      headers: withTraceHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return parseError(response, 'Failed to diff versions');
    }

    return (await response.json()) as VersionDiffResponse;
  },

  async evaluateQualityGates(params: RepoInput) {
    const response = await fetch('/api/quality-gates', {
      method: 'POST',
      headers: withTraceHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      return parseError(response, 'Failed to evaluate quality gates');
    }

    return (await response.json()) as QualityGatesResponse;
  },
};
