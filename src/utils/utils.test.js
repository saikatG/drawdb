import { describe, it, expect } from "vitest";
import { arrayIsEqual, strHasQuotes, isKeyword, isFunction } from "./utils";

describe("arrayIsEqual", () => {
  it("returns true for identical arrays", () => {
    expect(arrayIsEqual([1, 2, 3], [1, 2, 3])).toBe(true);
  });

  it("returns true for empty arrays", () => {
    expect(arrayIsEqual([], [])).toBe(true);
  });

  it("returns false for arrays with different values", () => {
    expect(arrayIsEqual([1, 2], [1, 3])).toBe(false);
  });

  it("returns false for arrays with different lengths", () => {
    expect(arrayIsEqual([1, 2, 3], [1, 2])).toBe(false);
  });

  it("compares nested arrays", () => {
    expect(arrayIsEqual([[1, 2], [3]], [[1, 2], [3]])).toBe(true);
    expect(arrayIsEqual([[1, 2], [3]], [[1, 2], [4]])).toBe(false);
  });

  it("compares arrays of objects", () => {
    expect(arrayIsEqual([{ a: 1 }], [{ a: 1 }])).toBe(true);
    expect(arrayIsEqual([{ a: 1 }], [{ a: 2 }])).toBe(false);
  });
});

describe("strHasQuotes", () => {
  it("detects single-quoted strings", () => {
    expect(strHasQuotes("'hello'")).toBe(true);
  });

  it("detects double-quoted strings", () => {
    expect(strHasQuotes('"hello"')).toBe(true);
  });

  it("detects backtick-quoted strings", () => {
    expect(strHasQuotes("`hello`")).toBe(true);
  });

  it("returns false for unquoted strings", () => {
    expect(strHasQuotes("hello")).toBe(false);
  });

  it("returns false for mismatched quotes", () => {
    expect(strHasQuotes("'hello\"")).toBe(false);
  });

  it("returns false for strings shorter than 2 characters", () => {
    expect(strHasQuotes("'")).toBe(false);
    expect(strHasQuotes("")).toBe(false);
  });

  it("returns true for empty quoted strings", () => {
    expect(strHasQuotes("''")).toBe(true);
  });
});

describe("isKeyword", () => {
  it("recognizes NULL as a keyword", () => {
    expect(isKeyword("NULL")).toBe(true);
  });

  it("is case-insensitive", () => {
    expect(isKeyword("null")).toBe(true);
    expect(isKeyword("True")).toBe(true);
    expect(isKeyword("false")).toBe(true);
  });

  it("recognizes all SQL keywords", () => {
    const keywords = [
      "NULL",
      "TRUE",
      "FALSE",
      "CURRENT_DATE",
      "CURRENT_TIME",
      "CURRENT_TIMESTAMP",
      "LOCALTIME",
      "LOCALTIMESTAMP",
    ];
    keywords.forEach((kw) => expect(isKeyword(kw)).toBe(true));
  });

  it("returns false for non-keywords", () => {
    expect(isKeyword("hello")).toBe(false);
    expect(isKeyword("NULLIFY")).toBe(false);
  });

  it("returns false for non-string inputs", () => {
    expect(isKeyword(123)).toBe(false);
    expect(isKeyword(undefined)).toBe(false);
    expect(isKeyword(null)).toBe(false);
  });
});

describe("isFunction", () => {
  it("detects function-like strings", () => {
    expect(isFunction("NOW()")).toBe(true);
    expect(isFunction("CONCAT(a, b)")).toBe(true);
    expect(isFunction("uuid_generate_v4()")).toBe(true);
  });

  it("returns false for plain strings", () => {
    expect(isFunction("hello")).toBe(false);
    expect(isFunction("123")).toBe(false);
  });

  it("returns false for empty parentheses without a name", () => {
    expect(isFunction("()")).toBe(false);
  });
});
