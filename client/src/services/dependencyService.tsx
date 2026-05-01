export async function fetchDependencyReport() {
  const res = await fetch('/api/dependency-check');
  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
  return res.json();
}

export default { fetchDependencyReport };
