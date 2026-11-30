import { describe, expect, it } from "vitest";
import { artScale } from "./scale";

describe("artScale", () => {
  it("is 2 CSS px per art pixel at 100 % and 150 %", () => {
    expect(artScale(1)).toBe(2);
    expect(artScale(1.5)).toBe(2);
  });

  it("lands on whole device pixels at 125 % and 175 %", () => {
    expect(artScale(1.25) * 1.25).toBe(3);
    expect(artScale(1.75) * 1.75).toBe(4);
  });

  it("falls back to 2 for broken ratios", () => {
    expect(artScale(0)).toBe(2);
    expect(artScale(Number.NaN)).toBe(2);
  });
});
