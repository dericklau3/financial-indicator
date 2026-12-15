const API_URL = "https://api.alternative.me/fng/?limit=1";

export async function loadCryptoFearGreed(fetchImpl = fetch, { signal } = {}) {
  const response = await fetchImpl(API_URL, { signal, cache: "no-store" });
  if (!response.ok) throw new Error(`Crypto index request failed: ${response.status}`);
  const payload = await response.json();
  const entry = payload?.data?.[0];
  if (payload?.metadata?.error || !entry ||
      !/^\d+$/.test(String(entry.value)) ||
      !/^\d+$/.test(String(entry.timestamp))) {
    throw new Error("Invalid crypto index response");
  }
  const value = Number(entry.value);
  const timestamp = Number(entry.timestamp);
  const date = new Date(timestamp * 1000);
  if (!Number.isInteger(value) || value < 0 || value > 100 ||
      !Number.isFinite(date.getTime()) || timestamp <= 0) {
    throw new Error("Invalid crypto index value or date");
  }
  return { value, date: date.toISOString().slice(0, 10) };
}
