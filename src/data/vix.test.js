import { describe, expect, test } from "bun:test";
import { selectVixSnapshot } from "./vix.js";

describe("VIX card source selection", () => {
  test("uses FRED when at least as recent as the backup", () => {
    expect(selectVixSnapshot({ value: 22.5, date: "2026-12-14" }, {
      vix: 23.25, vixDate: "2026-12-11",
    })).toEqual({ value: 22.5, date: "2026-12-14", source: "FRED" });
  });
  test("uses the saved value if FRED is unavailable or older", () => {
    const metrics = { vix: 23.25, vixDate: "2026-12-11" };
    const expected = { value: 23.25, date: "2026-12-11", source: "cache" };
    expect(selectVixSnapshot(null, metrics)).toEqual(expected);
    expect(selectVixSnapshot({ value: 21, date: "2026-12-10" }, metrics)).toEqual(expected);
    expect(selectVixSnapshot(null, {})).toBeNull();
  });
});
