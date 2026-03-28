import { Link } from 'react-router-dom';
import { useRecentRepos } from '../hooks/useRecentRepos';
import { FileText, Layers, GitBranch, Clock, Trash2, ExternalLink, BarChart3, FolderGit2, GitCompare, ShieldCheck } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export function Dashboard() {
  const { recentRepos, removeRecentRepo, clearRecentRepos } = useRecentRepos();
  const { theme } = useTheme();

  const stats = {
    totalRepos: recentRepos.length,
    withDocs: recentRepos.filter(r => r.hasDocumentation).length,
    withDiagrams: recentRepos.filter(r => r.hasDiagrams).length,
  };

  return (
    <div className={`min-h-screen py-12 px-4 sm:px-6 lg:px-8 ${theme === 'dark' ? 'bg-black' : 'bg-gray-50'}`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Dashboard
              </h1>
              <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Overview of your analyzed repositories
              </p>
            </div>
            {recentRepos.length > 0 && (
              <button
                onClick={clearRecentRepos}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear All
              </button>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className={`p-6 rounded-2xl border ${theme === 'dark' ? 'bg-gradient-to-br from-purple-900/20 to-purple-900/5 border-purple-500/20' : 'bg-white border-purple-200'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Total Repositories
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {stats.totalRepos}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-purple-500/10">
                  <FolderGit2 className="w-8 h-8 text-purple-500" />
                </div>
              </div>
            </div>

            <div className={`p-6 rounded-2xl border ${theme === 'dark' ? 'bg-gradient-to-br from-blue-900/20 to-blue-900/5 border-blue-500/20' : 'bg-white border-blue-200'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    With Documentation
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {stats.withDocs}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-blue-500/10">
                  <FileText className="w-8 h-8 text-blue-500" />
                </div>
              </div>
            </div>

            <div className={`p-6 rounded-2xl border ${theme === 'dark' ? 'bg-gradient-to-br from-green-900/20 to-green-900/5 border-green-500/20' : 'bg-white border-green-200'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    With Diagrams
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {stats.withDiagrams}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-green-500/10">
                  <Layers className="w-8 h-8 text-green-500" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Repositories */}
        <div>
          <h2 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Recent Repositories
          </h2>

          {recentRepos.length === 0 ? (
            <div className={`text-center py-16 rounded-2xl border ${theme === 'dark' ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'}`}>
              <BarChart3 className={`w-16 h-16 mx-auto mb-4 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} />
              <h3 className={`text-xl font-semibold mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                No repositories yet
              </h3>
              <p className={`mb-6 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>
                Start by validating a repository
              </p>
              <Link
                to="/repo-validator"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all"
              >
                <GitBranch className="w-5 h-5" />
                Validate Repository
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {recentRepos.map((repo, idx) => (
                <div
                  key={`${repo.owner}-${repo.repo}-${repo.branch}-${idx}`}
                  className={`p-6 rounded-2xl border ${
                    theme === 'dark'
                      ? 'bg-gray-900/50 border-gray-800 hover:border-purple-500/50'
                      : 'bg-white border-gray-200 hover:border-purple-300'
                  } transition-all group`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {repo.owner}/{repo.repo}
                        </h3>
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-500 hover:text-purple-500 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <GitBranch className="w-4 h-4" />
                          {repo.branch}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {new Date(repo.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeRecentRepo(repo.owner, repo.repo, repo.branch)}
                      className="p-2 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-500 transition-colors"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Status Badges */}
                  <div className="flex gap-2 mb-4">
                    {repo.hasDocumentation && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-500 border border-blue-500/20">
                        <FileText className="w-3 h-3 inline mr-1" />
                        Docs
                      </span>
                    )}
                    {repo.hasDiagrams && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-500 border border-green-500/20">
                        <Layers className="w-3 h-3 inline mr-1" />
                        Diagrams
                      </span>
                    )}
                  </div>

                  {/* Quick Actions */}
                  <div className="flex gap-2">
                    <Link
                      to="/repo-validator"
                      state={{ defaultUrl: repo.url, defaultBranch: repo.branch }}
                      className={`flex-1 px-4 py-2 rounded-lg text-center text-sm font-medium transition-colors ${
                        theme === 'dark'
                          ? 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-400'
                          : 'bg-purple-100 hover:bg-purple-200 text-purple-700'
                      }`}
                    >
                      Re-validate
                    </Link>
                    {repo.hasDocumentation && (
                      <Link
                        to="/documentation"
                        state={{ repoInfo: repo }}
                        className={`flex-1 px-4 py-2 rounded-lg text-center text-sm font-medium transition-colors ${
                          theme === 'dark'
                            ? 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-400'
                            : 'bg-blue-100 hover:bg-blue-200 text-blue-700'
                        }`}
                      >
                        View Docs
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6">
          <Link
            to="/repo-validator"
            className={`p-6 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-purple-900/20 to-purple-900/5 border-purple-500/20 hover:border-purple-500/50'
                : 'bg-gradient-to-br from-purple-50 to-white border-purple-200 hover:border-purple-400'
            } transition-all group`}
          >
            <GitBranch className={`w-8 h-8 mb-3 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'} group-hover:scale-110 transition-transform`} />
            <h3 className={`text-lg font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Validate Repository
            </h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Analyze a new GitHub repository
            </p>
          </Link>

          <Link
            to="/architecture"
            className={`p-6 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-blue-900/20 to-blue-900/5 border-blue-500/20 hover:border-blue-500/50'
                : 'bg-gradient-to-br from-blue-50 to-white border-blue-200 hover:border-blue-400'
            } transition-all group`}
          >
            <Layers className={`w-8 h-8 mb-3 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} group-hover:scale-110 transition-transform`} />
            <h3 className={`text-lg font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Generate Diagrams
            </h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Create architecture visualizations
            </p>
          </Link>

          <Link
            to="/"
            className={`p-6 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-green-900/20 to-green-900/5 border-green-500/20 hover:border-green-500/50'
                : 'bg-gradient-to-br from-green-50 to-white border-green-200 hover:border-green-400'
            } transition-all group`}
          >
            <FileText className={`w-8 h-8 mb-3 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'} group-hover:scale-110 transition-transform`} />
            <h3 className={`text-lg font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Documentation
            </h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Generate SDLC documentation
            </p>
          </Link>

          <Link
            to="/version-diff"
            className={`p-6 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-indigo-900/20 to-indigo-900/5 border-indigo-500/20 hover:border-indigo-500/50'
                : 'bg-gradient-to-br from-indigo-50 to-white border-indigo-200 hover:border-indigo-400'
            } transition-all group`}
          >
            <GitCompare className={`w-8 h-8 mb-3 ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'} group-hover:scale-110 transition-transform`} />
            <h3 className={`text-lg font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Version Diff
            </h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Compare docs/diagrams across commits
            </p>
          </Link>

          <Link
            to="/quality-gates"
            className={`p-6 rounded-2xl border ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-orange-900/20 to-orange-900/5 border-orange-500/20 hover:border-orange-500/50'
                : 'bg-gradient-to-br from-orange-50 to-white border-orange-200 hover:border-orange-400'
            } transition-all group`}
          >
            <ShieldCheck className={`w-8 h-8 mb-3 ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'} group-hover:scale-110 transition-transform`} />
            <h3 className={`text-lg font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Quality Gates
            </h3>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Readiness score and gate checks
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
