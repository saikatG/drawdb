import { describe, it, expect } from "vitest";
import { deepDiff } from "./diff";

function diff(original, modified, keysToIgnore = []) {
  const acc = {};
  deepDiff(original, modified, acc, keysToIgnore);
  return acc;
}

describe("deepDiff", () => {
  it("returns empty for identical objects", () => {
    expect(diff({ a: 1, b: "x" }, { a: 1, b: "x" })).toEqual({});
  });

  it("detects primitive value changes", () => {
    const result = diff({ a: 1 }, { a: 2 });
    expect(result).toEqual({ a: { from: 1, to: 2 } });
  });

  it("detects added keys", () => {
    const result = diff({}, { a: 1 });
    expect(result).toEqual({ a: { from: null, to: 1 } });
  });

  it("detects removed keys", () => {
    const result = diff({ a: 1 }, {});
    expect(result).toEqual({ a: { from: 1, to: null } });
  });

  it("handles nested object changes", () => {
    const result = diff({ nested: { x: 1 } }, { nested: { x: 2 } });
    expect(result).toEqual({ "nested#x": { from: 1, to: 2 } });
  });

  it("respects keysToIgnore", () => {
    const result = diff({ a: 1, b: 2 }, { a: 99, b: 3 }, ["a"]);
    expect(result).toEqual({ b: { from: 2, to: 3 } });
  });

  it("detects changes in simple arrays", () => {
    const result = diff({ arr: [1, 2] }, { arr: [1, 3] });
    expect(result).toEqual({ arr: { from: [1, 2], to: [1, 3] } });
  });

  it("detects added items in arrays of objects (by id)", () => {
    const original = { items: [] };
    const modified = { items: [{ id: 1, name: "a" }] };
    const result = diff(original, modified);
    expect(result["items[id=1,name=a]"]).toEqual({
      from: null,
      to: { id: 1, name: "a" },
    });
  });

  it("detects removed items in arrays of objects (by id)", () => {
    const original = { items: [{ id: 1, name: "a" }] };
    const modified = { items: [] };
    const result = diff(original, modified);
    expect(result["items[id=1,name=a]"]).toEqual({
      from: { id: 1, name: "a" },
      to: null,
    });
  });

  it("detects changes within array-of-objects items", () => {
    const original = { items: [{ id: 1, name: "a", value: 10 }] };
    const modified = { items: [{ id: 1, name: "a", value: 20 }] };
    const result = diff(original, modified);
    expect(result["items[id=1,name=a]#value"]).toEqual({
      from: 10,
      to: 20,
    });
  });

  it("treats two empty objects as equal", () => {
    expect(diff({ a: {} }, { a: {} })).toEqual({});
  });

  it("detects object-to-primitive changes", () => {
    const result = diff({ a: { nested: 1 } }, { a: "string" });
    expect(result.a).toEqual({ from: { nested: 1 }, to: "string" });
  });
});
