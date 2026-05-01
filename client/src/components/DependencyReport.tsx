import React, { useEffect, useState } from 'react';
import { fetchDependencyReport } from '../services/dependencyService';

export default function DependencyReport(): JSX.Element {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    let mounted = true;
    fetchDependencyReport()
      .then((r) => {
        if (mounted) setReport(r);
      })
      .catch((e) => {
        if (mounted) setError(String(e));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false };
  }, []);

  if (loading) return <div>Loading dependency report…</div>;
  if (error) return <div style={{ color: 'crimson' }}>Error: {error}</div>;

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 12 }}>
      <h3>Dependency Check Report</h3>
      <p>Generated: {report?.generatedAt}</p>
      <div style={{ marginTop: 8 }}>
        {Object.entries(report?.report || {}).map(([pkg, data]) => (
          <section key={pkg} style={{ marginBottom: 12 }}>
            <strong>{pkg}</strong>
            <pre style={{ whiteSpace: 'pre-wrap', background: '#f6f8fa', padding: 8 }}>
              {JSON.stringify(data, null, 2)}
            </pre>
          </section>
        ))}
      </div>
    </div>
  );
}
