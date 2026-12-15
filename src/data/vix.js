const YAHOO_URL = "https://query1.finance.yahoo.com/v8/finance/chart/%5EVIX?range=1d&interval=1d";
const PROXY_URL = "https://proxy.cors.dev/" + YAHOO_URL;

export function parseVixQuote(payload) {
  const meta = payload?.chart?.result?.[0]?.meta;
  if (payload?.chart?.error || meta?.symbol !== "^VIX" ||
      !Number.isFinite(meta.regularMarketPrice) || meta.regularMarketPrice <= 0 ||
      !Number.isFinite(meta.regularMarketTime) || meta.regularMarketTime <= 0) {
    throw new Error("Invalid Yahoo VIX quote");
  }
  const timestamp = new Date(meta.regularMarketTime * 1000);
  if (!Number.isFinite(timestamp.getTime())) throw new Error("Invalid quote timestamp");
  return { value: meta.regularMarketPrice, timestamp: timestamp.toISOString() };
}

export async function loadVixSnapshot(fetchImpl = fetch, { signal } = {}) {
  const response = await fetchImpl(PROXY_URL, { signal, credentials: "omit", cache: "no-store" });
  if (!response.ok) throw new Error(`VIX request failed: ${response.status}`);
  return parseVixQuote(await response.json());
}
