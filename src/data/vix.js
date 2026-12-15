function validSnapshot(snapshot) {
  return !!snapshot && Number.isFinite(snapshot.value) && snapshot.value > 0 &&
    typeof snapshot.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(snapshot.date);
}

export function selectVixSnapshot(snapshot, metrics) {
  const backup = Number.isFinite(metrics?.vix) && metrics.vix > 0
    ? { value: metrics.vix, date: metrics.vixDate || null, source: "cache" }
    : null;
  if (validSnapshot(snapshot) && (!backup?.date || snapshot.date >= backup.date)) {
    return { ...snapshot, source: "FRED" };
  }
  return backup;
}

export async function loadVixSnapshot(fetchImpl = fetch, { signal } = {}) {
  const response = await fetchImpl(`${import.meta.env.BASE_URL}vix.json`, {
    signal, cache: "no-store",
  });
  if (!response.ok) throw new Error(`VIX snapshot request failed: ${response.status}`);
  const snapshot = await response.json();
  if (!validSnapshot(snapshot)) throw new Error("Invalid VIX snapshot");
  return snapshot;
}
