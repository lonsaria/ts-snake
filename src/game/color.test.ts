import { describe, expect, it } from "vitest";

import { buildRamp } from "./color";

describe("buildRamp", () => {
  it("interpolates between the start and end colors", () => {
    expect(buildRamp("#000000", "#ffffff", 3)).toEqual(["#000000", "#808080", "#ffffff"]);
  });

  it("keeps the endpoints exact", () => {
    const ramp = buildRamp("#1b4332", "#95d5b2", 64);

    expect(ramp).toHaveLength(64);
    expect(ramp[0]).toBe("#1b4332");
    expect(ramp.at(-1)).toBe("#95d5b2");
  });

  it("supports short hex values", () => {
    expect(buildRamp("#000", "#fff", 2)).toEqual(["#000000", "#ffffff"]);
  });

  it("falls back to the start color for invalid input", () => {
    expect(buildRamp("red", "#fff", 4)).toEqual(["red"]);
  });
});
