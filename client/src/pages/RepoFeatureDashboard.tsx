import { AlertCircle, ArrowLeft, BarChart3, CheckCircle, FileText, Network, Package } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRepo } from '../contexts/RepoContext';

export default function RepoFeatureDashboard(): JSX.Element {
  const navigate = useNavigate();
  const { currentRepo, clearCurrentRepo } = useRepo();
  const [activeTab, setActiveTab] = useState<'overview' | 'docs' | 'diagrams' | 'quality' | 'versions' | 'dependencies'>('overview');

  if (!currentRepo) {
    return <div className="min-h-screen flex items-center justify-center"><button onClick={() => navigate('/repo-validator')} className="text-blue-400">Go back to validator</button></div>;
  }

  const handleExitRepo = () => {
    clearCurrentRepo();
    navigate('/repo-validator');
  };

  const features = [
    { id: 'overview' as const, label: '📊 Overview', icon: BarChart3 },
    { id: 'docs' as const, label: '📝 Documentation', icon: FileText },
    { id: 'diagrams' as const, label: '🎨 Diagrams', icon: Network },
    { id: 'quality' as const, label: '✅ Quality Gates', icon: CheckCircle },
    { id: 'versions' as const, label: '📦 Versions', icon: Package },
    { id: 'dependencies' as const, label: '🔍 Dependencies', icon: AlertCircle },
  ];

  return (
    <div className="min-h-screen bg-transparent text-white relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
  <div
    className="absolute left-1/2 top-[-20%] h-[1200px] w-[1800px] -translate-x-1/2 opacity-35"
    style={{
      background:
        'radial-gradient(ellipse at top, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.04) 30%, rgba(255,255,255,0.015) 50%, transparent 75%)',
      filter: 'blur(140px)',
    }}
  />

  <div
    className="absolute left-1/2 top-[15%] h-[700px] w-[1000px] -translate-x-1/2 opacity-15"
    style={{
      background:
        'radial-gradient(circle, rgba(255,255,255,0.08), transparent 70%)',
      filter: 'blur(120px)',
    }}
  />
</div>

<div className="relative z-10"></div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={handleExitRepo}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            Exit Repository & Change Repo
          </button>

          <div className="mb-8">
            <h1 className="text-5xl sm:text-6xl font-bold text-white mb-2 tracking-tight">
              Repository Feature Hub
            </h1>
            <p className="text-gray-400">
              {currentRepo.owner}/{currentRepo.repo} ({currentRepo.branch})
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Validated: {new Date(currentRepo.validatedAt).toLocaleString()}
            </p>
          </div>

          {/* Feature Tab Navigation */}
          <div className="flex gap-2 overflow-x-auto pb-4 border-b border-white/10">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <button
                  key={feature.id}
                  onClick={() => setActiveTab(feature.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-t-lg font-medium transition-all whitespace-nowrap ${
                    activeTab === feature.id
                      ? 'bg-white/10 border border-white/20 text-white backdrop-blur-xl'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {feature.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <OverviewTab repo={currentRepo} />
          )}
          {activeTab === 'docs' && (
            <DocsTab repo={currentRepo} />
          )}
          {activeTab === 'diagrams' && (
            <DiagramsTab repo={currentRepo} />
          )}
          {activeTab === 'quality' && (
            <QualityTab repo={currentRepo} />
          )}
          {activeTab === 'versions' && (
            <VersionsTab repo={currentRepo} />
          )}
          {activeTab === 'dependencies' && (
            <DependenciesTab repo={currentRepo} />
          )}
        </div>
      </div>
    </div>
  );
}

function OverviewTab({ repo }: { repo: any }): JSX.Element {
  const analysis = repo.analysis || {};
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
        <h3 className="text-xl font-bold mb-4">Repository Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-gray-400 text-sm">Languages</p>
            <p className="text-lg font-semibold">{Object.keys(analysis.languages || {}).length}</p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Frameworks</p>
            <p className="text-lg font-semibold">{(analysis.frameworks || []).length}</p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Dependencies</p>
            <p className="text-lg font-semibold">{(analysis.dependencies || []).length}</p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Databases</p>
            <p className="text-lg font-semibold">{(analysis.databases || []).length}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
        <h3 className="text-xl font-bold mb-4">Features Detected</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="flex items-center gap-2">
            {analysis.hasTests ? <CheckCircle className="w-5 h-5 text-green-400" /> : <AlertCircle className="w-5 h-5 text-gray-500" />}
            <span className={analysis.hasTests ? 'text-green-300' : 'text-gray-400'}>Tests</span>
          </div>
          <div className="flex items-center gap-2">
            {analysis.hasCI ? <CheckCircle className="w-5 h-5 text-green-400" /> : <AlertCircle className="w-5 h-5 text-gray-500" />}
            <span className={analysis.hasCI ? 'text-green-300' : 'text-gray-400'}>CI/CD</span>
          </div>
          <div className="flex items-center gap-2">
            {analysis.hasDocker ? <CheckCircle className="w-5 h-5 text-green-400" /> : <AlertCircle className="w-5 h-5 text-gray-500" />}
            <span className={analysis.hasDocker ? 'text-green-300' : 'text-gray-400'}>Docker</span>
          </div>
        </div>
      </div>

      {analysis.frameworks && analysis.frameworks.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
          <h3 className="text-xl font-bold mb-4">Technology Stack</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.frameworks.map((fw: string) => (
              <span key={fw} className="px-3 py-1 bg-purple-600/30 border border-purple-400/50 rounded-full text-sm text-purple-200">
                {fw}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DocsTab({ repo }: { repo: any }): JSX.Element {
  const navigate = useNavigate();
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
      <h3 className="text-xl font-bold mb-4">Generate & View Documentation</h3>
      <p className="text-gray-400 mb-4">
        Generate comprehensive Software Requirements Specification, System Design, Test Plan, and Deployment Guide using AI analysis.
      </p>
      <button
        onClick={() => {
          navigate("/generate-diagrams", {
            state: {
              owner: repo.owner,
              repo: repo.repo,
              branch: repo.branch,
              url: repo.url,
            },
          });
        }}
        className="px-6 py-3 bg-white text-black hover:bg-white/90 rounded-lg font-medium transition-all"
      >
        Generate Documentation
      </button>
    </div>
  );
}

function DiagramsTab({ repo }: { repo: any }): JSX.Element {
  const navigate = useNavigate();
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
      <h3 className="text-xl font-bold mb-4">Generate Architecture Diagrams</h3>
      <p className="text-gray-400 mb-4">
        Generate Mermaid-based architecture, data flow, and component diagrams for the repository.
      </p>
      <button
        onClick={() => {
          navigate("/generate-diagrams", {
            state: {
              owner: repo.owner,
              repo: repo.repo,
              branch: repo.branch,
              url: repo.url,
            },
          });
        }}
        className="px-6 py-3 bg-white text-black hover:bg-white/90 rounded-lg font-medium transition-all"
      >
        Generate Diagrams
      </button>
    </div>
  );
}

function QualityTab({ repo }: { repo: any }): JSX.Element {
  const navigate = useNavigate();
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
      <h3 className="text-xl font-bold mb-4">Quality Gates Assessment</h3>
      <p className="text-gray-400 mb-4">
        Evaluate repository quality based on tests, CI/CD, linting, security practices, and more.
      </p>
      <button
        onClick={() => {
          navigate("/quality-gates", {
            state: {
              owner: repo.owner,
              repo: repo.repo,
              branch: repo.branch,
              url: repo.url,
            },
          });
        }}
        className="px-6 py-3 bg-white text-black hover:bg-white/90 rounded-lg font-medium transition-all"
      >
        Evaluate Quality Gates
      </button>
    </div>
  );
}

function VersionsTab({ repo }: { repo: any }): JSX.Element {
  const navigate = useNavigate();
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
      <h3 className="text-xl font-bold mb-4">Version History & Diff</h3>
      <p className="text-gray-400 mb-4">
        View all artifact versions (docs, diagrams) and compare differences between versions.
      </p>
      <button
        onClick={() => {
          navigate("/version-diff", {
            state: {
              owner: repo.owner,
              repo: repo.repo,
              branch: repo.branch,
            },
          });
        }}
        className="px-6 py-3 bg-white text-black hover:bg-white/90 rounded-lg font-medium transition-all"
      >
        View Version History
      </button>
    </div>
  );
}

function DependenciesTab({ repo }: { repo: any }): JSX.Element {
  const navigate = useNavigate();
  const depReport = repo.dependencyReport || {};
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
        <h3 className="text-xl font-bold mb-4">Dependency Health Report</h3>
        <div className="text-sm text-gray-300 space-y-2">
          {depReport.type ? (
            <>
              <div>
                <strong>Repository Type:</strong> {depReport.type}
              </div>
              {depReport.outdated?.parsed && (
                <div>
                  <strong>Outdated Packages:</strong> {Object.keys(depReport.outdated.parsed).length || 0}
                </div>
              )}
              {depReport.audit?.parsed?.metadata && (
                <div>
                  <strong>Security Vulnerabilities:</strong> {depReport.audit.parsed.metadata.vulnerabilities || 0}
                </div>
              )}
              {depReport.requirements && (
                <div>
                  <strong>Python Dependencies:</strong> {depReport.requirements.length || 0}
                </div>
              )}
            </>
          ) : (
            <p className="text-gray-500">No dependency report available. Generate documentation to scan dependencies.</p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
        <h3 className="text-xl font-bold mb-4">Actions</h3>
        <button
          onClick={() => {
            navigate("/dashboard", {
              state: {
                owner: repo.owner,
                repo: repo.repo,
                branch: repo.branch,
              },
            });
          }}
          className="px-6 py-3 bg-white text-black hover:bg-white/90 rounded-lg font-medium transition-all"
        >
          View Dependency Details
        </button>
      </div>
    </div>
  );
}
