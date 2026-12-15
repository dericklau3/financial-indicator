import { describe, expect, test } from "bun:test";
import { loadCryptoFearGreed } from "./crypto-fear-greed.js";

describe("Crypto Fear & Greed API", () => {
  test("reads official score including zero and UTC date", async () => {
    const result = await loadCryptoFearGreed(async (url, options) => {
      expect(url).toBe("https://api.alternative.me/fng/?limit=1");
      expect(options.cache).toBe("no-store");
      return { ok: true, json: async () => ({
        data: [{ value: "0", timestamp: "1767225600" }],
        metadata: { error: null },
      }) };
    });
    expect(result).toEqual({ value: 0, date: "2026-01-01" });
  });

  test("rejects HTTP errors and invalid payloads", async () => {
    await expect(loadCryptoFearGreed(async () => ({ ok: false, status: 503 }))).rejects.toThrow();
    for (const data of [[], [{ value: "101", timestamp: "1767225600" }], [{ value: "", timestamp: "1767225600" }], [{ value: "5", timestamp: null }]]) {
      await expect(loadCryptoFearGreed(async () => ({ ok: true, json: async () => ({ data }) }))).rejects.toThrow();
    }
  });
});
