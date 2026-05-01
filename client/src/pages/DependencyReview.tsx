import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, CheckCircle, Package, TrendingUp, Shield, Code } from 'lucide-react';

interface DependencyReport {
  type?: string;
  outdated?: { parsed?: Record<string, any> };
  audit?: { parsed?: any };
  requirements?: string[];
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  pip_audit?: { parsed?: any };
  manifests?: string[];
}

export default function DependencyReview(): JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const [depReport, setDepReport] = useState<DependencyReport | null>(null);

  useEffect(() => {
    if (location.state?.dependencyReport) {
      setDepReport(location.state.dependencyReport);
    }
  }, [location.state]);

  if (!depReport) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="text-center py-16">
            <p className="text-gray-400">No dependency report available</p>
          </div>
        </div>
      </div>
    );
  }

  const outdatedPackages = depReport.outdated?.parsed || {};
  const auditData = depReport.audit?.parsed || {};
  const vulnerabilities = auditData.metadata?.vulnerabilities || 0;
  const totalDeps = Object.keys(depReport.dependencies || {}).length + Object.keys(depReport.devDependencies || {}).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>

          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-green-400 via-purple-400 to-green-400 bg-clip-text text-transparent mb-2">
            Dependency Review & Analysis
          </h1>
          <p className="text-gray-400">
            Comprehensive analysis of your project dependencies
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl border border-white/10 bg-black/40 p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Dependencies</p>
                <p className="text-3xl font-bold mt-2">{totalDeps}</p>
              </div>
              <Package className="w-8 h-8 text-blue-400 opacity-50" />
            </div>
          </div>

          <div className={`rounded-2xl border ${Object.keys(outdatedPackages).length > 0 ? 'border-yellow-500/30' : 'border-green-500/30'} bg-black/40 p-6 backdrop-blur-sm`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Outdated Packages</p>
                <p className={`text-3xl font-bold mt-2 ${Object.keys(outdatedPackages).length > 0 ? 'text-yellow-400' : 'text-green-400'}`}>
                  {Object.keys(outdatedPackages).length}
                </p>
              </div>
              <TrendingUp className={`w-8 h-8 ${Object.keys(outdatedPackages).length > 0 ? 'text-yellow-400' : 'text-green-400'} opacity-50`} />
            </div>
          </div>

          <div className={`rounded-2xl border ${vulnerabilities > 0 ? 'border-red-500/30' : 'border-green-500/30'} bg-black/40 p-6 backdrop-blur-sm`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Vulnerabilities</p>
                <p className={`text-3xl font-bold mt-2 ${vulnerabilities > 0 ? 'text-red-400' : 'text-green-400'}`}>
                  {vulnerabilities}
                </p>
              </div>
              <Shield className={`w-8 h-8 ${vulnerabilities > 0 ? 'text-red-400' : 'text-green-400'} opacity-50`} />
            </div>
          </div>

          <div className="rounded-2xl border border-purple-500/30 bg-black/40 p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Repository Type</p>
                <p className="text-2xl font-bold mt-2 capitalize text-purple-400">{depReport.type || 'Mixed'}</p>
              </div>
              <Code className="w-8 h-8 text-purple-400 opacity-50" />
            </div>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="space-y-8">
          {/* Outdated Packages */}
          {Object.keys(outdatedPackages).length > 0 && (
            <div className="rounded-2xl border border-yellow-500/30 bg-black/40 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <AlertCircle className="w-6 h-6 text-yellow-400" />
                <h2 className="text-2xl font-bold text-yellow-400">Outdated Packages ({Object.keys(outdatedPackages).length})</h2>
              </div>
              <div className="space-y-3">
                {Object.entries(outdatedPackages).slice(0, 15).map(([pkg, info]: [string, any]) => (
                  <div key={pkg} className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-yellow-300">{pkg}</p>
                        <p className="text-sm text-gray-400 mt-1">
                          Current: <span className="font-mono">{info.current}</span> → Latest: <span className="font-mono text-green-400">{info.latest}</span>
                        </p>
                        {info.type && (
                          <p className="text-xs text-gray-500 mt-2">
                            Type: <span className="capitalize">{info.type}</span>
                          </p>
                        )}
                      </div>
                      <div className="px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/30 text-xs whitespace-nowrap">
                        Update available
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Security Vulnerabilities */}
          {vulnerabilities > 0 && (
            <div className="rounded-2xl border border-red-500/30 bg-black/40 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="w-6 h-6 text-red-400" />
                <h2 className="text-2xl font-bold text-red-400">Security Vulnerabilities ({vulnerabilities})</h2>
              </div>
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                <p className="text-red-300 mb-3">
                  Your project has <span className="font-bold">{vulnerabilities}</span> known security vulnerabilities.
                </p>
                <p className="text-gray-400 text-sm mb-4">
                  Run <code className="font-mono bg-black/40 px-2 py-1 rounded">npm audit</code> or <code className="font-mono bg-black/40 px-2 py-1 rounded">pip-audit</code> to see details and potential fixes.
                </p>
                <div className="mt-4 p-3 bg-black/40 rounded border border-red-500/20">
                  <p className="text-xs text-gray-500">Recommended action:</p>
                  <p className="text-sm text-red-300 mt-2">
                    1. Run audit command to identify affected packages<br/>
                    2. Update vulnerable packages to patched versions<br/>
                    3. Test your application thoroughly after updates<br/>
                    4. Monitor for security advisories
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Dependencies Overview */}
          {depReport.dependencies && Object.keys(depReport.dependencies).length > 0 && (
            <div className="rounded-2xl border border-blue-500/30 bg-black/40 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <Package className="w-6 h-6 text-blue-400" />
                <h2 className="text-2xl font-bold text-blue-400">Production Dependencies ({Object.keys(depReport.dependencies).length})</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.keys(depReport.dependencies).map((dep) => (
                  <span key={dep} className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/30 text-xs text-blue-300">
                    {dep}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Dev Dependencies */}
          {depReport.devDependencies && Object.keys(depReport.devDependencies).length > 0 && (
            <div className="rounded-2xl border border-purple-500/30 bg-black/40 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <Code className="w-6 h-6 text-purple-400" />
                <h2 className="text-2xl font-bold text-purple-400">Dev Dependencies ({Object.keys(depReport.devDependencies).length})</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.keys(depReport.devDependencies).map((dep) => (
                  <span key={dep} className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-xs text-purple-300">
                    {dep}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Python Requirements */}
          {depReport.requirements && depReport.requirements.length > 0 && (
            <div className="rounded-2xl border border-green-500/30 bg-black/40 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-6">
                <Package className="w-6 h-6 text-green-400" />
                <h2 className="text-2xl font-bold text-green-400">Python Dependencies ({depReport.requirements.length})</h2>
              </div>
              <div className="space-y-2">
                {depReport.requirements.slice(0, 20).map((req, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-green-500/10 border border-green-500/20">
                    <p className="font-mono text-sm text-green-300">{req}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          <div className="rounded-2xl border border-green-500/30 bg-black/40 p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle className="w-6 h-6 text-green-400" />
              <h2 className="text-2xl font-bold text-green-400">Recommendations</h2>
            </div>
            <ul className="space-y-3 text-gray-300">
              <li className="flex gap-3">
                <span className="text-green-400 font-bold">✓</span>
                <span><strong>Update outdated packages:</strong> {Object.keys(outdatedPackages).length > 0 ? `You have ${Object.keys(outdatedPackages).length} outdated packages. Update them regularly to get bug fixes and security patches.` : 'All packages are up-to-date!'}</span>
              </li>
              <li className="flex gap-3">
                <span className="text-green-400 font-bold">✓</span>
                <span><strong>Security audits:</strong> {vulnerabilities > 0 ? `Address ${vulnerabilities} known vulnerabilities immediately.` : 'No known vulnerabilities detected.'}</span>
              </li>
              <li className="flex gap-3">
                <span className="text-green-400 font-bold">✓</span>
                <span><strong>Dependency pinning:</strong> Use lock files (package-lock.json, poetry.lock) to ensure consistent installations across environments.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-green-400 font-bold">✓</span>
                <span><strong>Regular monitoring:</strong> Set up automated dependency update checks in your CI/CD pipeline.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-green-400 font-bold">✓</span>
                <span><strong>Remove unused dependencies:</strong> Periodically review and remove dependencies you no longer use to reduce attack surface.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
