import { describe, expect, test } from "bun:test";
import { loadVixSnapshot, parseVixQuote } from "./vix.js";

const quote = { chart: { result: [{ meta: { symbol: "^VIX", regularMarketPrice: 22.5, regularMarketTime: 1767225600 } }], error: null } };

describe("VIX direct quote", () => {
  test("reads actual index and timestamp", async () => {
    const result = await loadVixSnapshot(async (url, options) => {
      expect(url).toContain("proxy.cors.dev/https://query1.finance.yahoo.com/");
      expect(url).toContain("%5EVIX");
      expect(options.credentials).toBe("omit");
      return { ok: true, json: async () => quote };
    });
    expect(result).toEqual({ value: 22.5, timestamp: "2026-01-01T00:00:00.000Z" });
  });
  test("rejects malformed or incorrect symbols", () => {
    expect(() => parseVixQuote({})).toThrow();
    expect(() => parseVixQuote({ chart: { result: [{ meta: { ...quote.chart.result[0].meta, symbol: "VXX" } }] } })).toThrow();
    expect(() => parseVixQuote({ chart: { result: [{ meta: { ...quote.chart.result[0].meta, regularMarketPrice: null } }] } })).toThrow();
  });
  test("rejects failed requests", async () => {
    await expect(loadVixSnapshot(async () => ({ ok: false, status: 503 }))).rejects.toThrow();
  });
});
