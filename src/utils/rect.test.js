import { describe, it, expect } from "vitest";
import { getRectFromEndpoints, isInsideRect } from "./rect";

describe("getRectFromEndpoints", () => {
  it("creates a rect from top-left to bottom-right endpoints", () => {
    expect(getRectFromEndpoints({ x1: 0, y1: 0, x2: 100, y2: 50 })).toEqual({
      x: 0,
      y: 0,
      width: 100,
      height: 50,
    });
  });

  it("handles inverted endpoints (bottom-right to top-left)", () => {
    expect(getRectFromEndpoints({ x1: 100, y1: 50, x2: 0, y2: 0 })).toEqual({
      x: 0,
      y: 0,
      width: 100,
      height: 50,
    });
  });

  it("handles negative coordinates", () => {
    expect(
      getRectFromEndpoints({ x1: -10, y1: -20, x2: 10, y2: 20 }),
    ).toEqual({
      x: -10,
      y: -20,
      width: 20,
      height: 40,
    });
  });

  it("returns zero dimensions for identical points", () => {
    expect(getRectFromEndpoints({ x1: 5, y1: 5, x2: 5, y2: 5 })).toEqual({
      x: 5,
      y: 5,
      width: 0,
      height: 0,
    });
  });
});

describe("isInsideRect", () => {
  const outer = { x: 0, y: 0, width: 100, height: 100 };

  it("returns true when rect1 is fully inside rect2", () => {
    const inner = { x: 10, y: 10, width: 20, height: 20 };
    expect(isInsideRect(inner, outer)).toBe(true);
  });

  it("returns false when rect1 overflows rect2 on the right", () => {
    const overflow = { x: 10, y: 10, width: 200, height: 20 };
    expect(isInsideRect(overflow, outer)).toBe(false);
  });

  it("returns false when rect1 overflows rect2 on the bottom", () => {
    const overflow = { x: 10, y: 10, width: 20, height: 200 };
    expect(isInsideRect(overflow, outer)).toBe(false);
  });

  it("returns false when rect1 starts at the same origin as rect2 (not strictly inside)", () => {
    const sameOrigin = { x: 0, y: 0, width: 50, height: 50 };
    expect(isInsideRect(sameOrigin, outer)).toBe(false);
  });

  it("returns false when rects are identical", () => {
    expect(isInsideRect(outer, outer)).toBe(false);
  });

  it("returns false for completely disjoint rects", () => {
    const disjoint = { x: 200, y: 200, width: 10, height: 10 };
    expect(isInsideRect(disjoint, outer)).toBe(false);
  });
});
