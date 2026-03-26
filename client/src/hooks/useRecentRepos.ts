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

export function useRecentRepos() {
  const [recentRepos, setRecentRepos] = useState<RecentRepo[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recentRepos));
    } catch (err) {
      console.error('Failed to save recent repos:', err);
    }
  }, [recentRepos]);

  const addRecentRepo = (repo: Omit<RecentRepo, 'timestamp'>) => {
    setRecentRepos((prev) => {
      // Remove if already exists
      const filtered = prev.filter(
        (r) => !(r.owner === repo.owner && r.repo === repo.repo && r.branch === repo.branch)
      );
      
      // Add to front with timestamp
      const updated = [{ ...repo, timestamp: Date.now() }, ...filtered];
      
      // Keep only MAX_RECENT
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
