import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface ValidatedRepo {
  url: string;
  owner: string;
  repo: string;
  branch: string;
  analysis: any;
  dependencyReport: any;
  validatedAt: string;
}

interface RepoContextType {
  currentRepo: ValidatedRepo | null;
  setCurrentRepo: (repo: ValidatedRepo | null) => void;
  clearCurrentRepo: () => void;
  updateRepoAnalysis: (updates: Partial<ValidatedRepo>) => void;
  isValidating: boolean;
  setIsValidating: (val: boolean) => void;
}

const RepoContext = createContext<RepoContextType | undefined>(undefined);

export const RepoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentRepo, setCurrentRepo] = useState<ValidatedRepo | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const clearCurrentRepo = () => setCurrentRepo(null);
  const updateRepoAnalysis = (updates: Partial<ValidatedRepo>) => {
    if (currentRepo) {
      setCurrentRepo({ ...currentRepo, ...updates });
    }
  };

  return (
    <RepoContext.Provider
      value={{
        currentRepo,
        setCurrentRepo,
        clearCurrentRepo,
        updateRepoAnalysis,
        isValidating,
        setIsValidating,
      }}
    >
      {children}
    </RepoContext.Provider>
  );
};

export const useRepo = () => {
  const context = useContext(RepoContext);
  if (!context) {
    throw new Error('useRepo must be used within RepoProvider');
  }
  return context;
};

export default RepoContext;
