import { describe, it, expect } from "vitest";
import { escapeQuotes, exportFieldComment, parseDefault } from "./shared";
import { DB } from "../../data/constants";

describe("escapeQuotes", () => {
  it("escapes single quotes", () => {
    expect(escapeQuotes("it's")).toBe("it''s");
  });

  it("returns strings without quotes unchanged", () => {
    expect(escapeQuotes("hello")).toBe("hello");
  });

  it("escapes multiple single quotes", () => {
    expect(escapeQuotes("it's a 'test'")).toBe("it''s a ''test''");
  });

  it("handles empty strings", () => {
    expect(escapeQuotes("")).toBe("");
  });

  it("does not escape double quotes", () => {
    expect(escapeQuotes('say "hi"')).toBe('say "hi"');
  });
});

describe("exportFieldComment", () => {
  it("returns empty string for empty comment", () => {
    expect(exportFieldComment("")).toBe("");
  });

  it("formats a single-line comment", () => {
    expect(exportFieldComment("user id")).toBe("\t-- user id\n");
  });

  it("formats a multi-line comment", () => {
    expect(exportFieldComment("line1\nline2")).toBe(
      "\t-- line1\n\t-- line2\n",
    );
  });
});

describe("parseDefault", () => {
  it("wraps string-type defaults in quotes", () => {
    const field = { type: "VARCHAR", default: "hello" };
    expect(parseDefault(field, DB.GENERIC)).toBe("'hello'");
  });

  it("leaves keyword defaults unquoted", () => {
    const field = { type: "VARCHAR", default: "NULL" };
    expect(parseDefault(field, DB.GENERIC)).toBe("NULL");
  });

  it("leaves function defaults unquoted", () => {
    const field = { type: "VARCHAR", default: "NOW()" };
    expect(parseDefault(field, DB.GENERIC)).toBe("NOW()");
  });

  it("leaves numeric-type defaults unquoted", () => {
    const field = { type: "INT", default: "42" };
    expect(parseDefault(field, DB.GENERIC)).toBe("42");
  });

  it("escapes quotes inside string defaults", () => {
    const field = { type: "VARCHAR", default: "it's" };
    expect(parseDefault(field, DB.GENERIC)).toBe("'it''s'");
  });
});
