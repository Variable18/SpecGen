import { useState, useEffect } from 'react';

export interface RecentRepo {
  owner: string;
  repo: string;
  branch: string;
  url: string;
  timestamp: number;
  hasDocumentation?: boolean;
  hasDiagrams?: boolean;
}

const STORAGE_KEY = 'specgen_recent_repos';
const MAX_RECENT = 10;

function normalizeStoredRepo(value: unknown): RecentRepo | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const candidate = value as Partial<RecentRepo>;
  if (
    typeof candidate.owner !== 'string' ||
    typeof candidate.repo !== 'string' ||
    typeof candidate.branch !== 'string' ||
    typeof candidate.url !== 'string'
  ) {
    return null;
  }

  return {
    owner: candidate.owner,
    repo: candidate.repo,
    branch: candidate.branch,
    url: candidate.url,
    timestamp: typeof candidate.timestamp === 'number' ? candidate.timestamp : Date.now(),
    hasDocumentation: Boolean(candidate.hasDocumentation),
    hasDiagrams: Boolean(candidate.hasDiagrams),
  };
}

function parseStoredRepos(raw: string | null): RecentRepo[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map(normalizeStoredRepo)
      .filter((repo): repo is RecentRepo => Boolean(repo))
      .slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

export function useRecentRepos() {
  const [recentRepos, setRecentRepos] = useState<RecentRepo[]>(() =>
    parseStoredRepos(localStorage.getItem(STORAGE_KEY))
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recentRepos));
    } catch (err) {
      console.error('Failed to save recent repos:', err);
    }
  }, [recentRepos]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) {
        return;
      }
      setRecentRepos(parseStoredRepos(event.newValue));
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addRecentRepo = (repo: Omit<RecentRepo, 'timestamp'>) => {
    setRecentRepos((prev) => {
      const existing = prev.find(
        (r) => r.owner === repo.owner && r.repo === repo.repo && r.branch === repo.branch
      );
      const filtered = prev.filter(
        (r) => !(r.owner === repo.owner && r.repo === repo.repo && r.branch === repo.branch)
      );
      
      const updatedRepo: RecentRepo = {
        owner: repo.owner,
        repo: repo.repo,
        branch: repo.branch,
        url: repo.url,
        timestamp: Date.now(),
        hasDocumentation: Boolean(repo.hasDocumentation || existing?.hasDocumentation),
        hasDiagrams: Boolean(repo.hasDiagrams || existing?.hasDiagrams),
      };

      const updated = [updatedRepo, ...filtered];
      
      return updated.slice(0, MAX_RECENT);
    });
  };

  const updateRepoFlags = (owner: string, repo: string, branch: string, flags: Partial<Pick<RecentRepo, 'hasDocumentation' | 'hasDiagrams'>>) => {
    setRecentRepos((prev) =>
      prev.map((r) =>
        r.owner === owner && r.repo === repo && r.branch === branch
          ? { ...r, ...flags }
          : r
      )
    );
  };

  const removeRecentRepo = (owner: string, repo: string, branch: string) => {
    setRecentRepos((prev) =>
      prev.filter((r) => !(r.owner === owner && r.repo === repo && r.branch === branch))
    );
  };

  const clearRecentRepos = () => {
    setRecentRepos([]);
  };

  return {
    recentRepos,
    addRecentRepo,
    updateRepoFlags,
    removeRecentRepo,
    clearRecentRepos,
  };
}
