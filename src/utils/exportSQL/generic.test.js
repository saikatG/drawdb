import { describe, it, expect } from "vitest";
import { getJsonType, getTypeString, getSQLiteType } from "./generic";
import { DB } from "../../data/constants";

describe("getJsonType", () => {
  it("returns number type for INT", () => {
    expect(getJsonType({ type: "INT" })).toBe('{ "type" : "number" }');
  });

  it("returns number type for DECIMAL", () => {
    expect(getJsonType({ type: "DECIMAL" })).toBe('{ "type" : "number" }');
  });

  it("returns boolean type for BOOLEAN", () => {
    expect(getJsonType({ type: "BOOLEAN" })).toBe('{ "type" : "boolean" }');
  });

  it("returns string type for VARCHAR", () => {
    expect(getJsonType({ type: "VARCHAR" })).toBe('{ "type" : "string"}');
  });

  it("returns object type for JSON", () => {
    expect(getJsonType({ type: "JSON" })).toContain('"type" : "object"');
  });

  it("returns enum schema for ENUM", () => {
    const result = getJsonType({ type: "ENUM", values: ["a", "b"] });
    expect(result).toContain('"type" : "string"');
    expect(result).toContain('"enum"');
    expect(result).toContain('"a"');
    expect(result).toContain('"b"');
  });

  it("returns array schema for SET", () => {
    const result = getJsonType({ type: "SET", values: ["x", "y"] });
    expect(result).toContain('"type": "array"');
    expect(result).toContain('"x"');
  });

  it("returns object type for custom (non-default) types", () => {
    const result = getJsonType({ type: "my_custom_type" });
    expect(result).toContain("additionalProperties");
  });
});

describe("getSQLiteType", () => {
  it("maps INT to INTEGER", () => {
    expect(getSQLiteType({ type: "INT" })).toBe("INTEGER");
  });

  it("maps SMALLINT to INTEGER", () => {
    expect(getSQLiteType({ type: "SMALLINT" })).toBe("INTEGER");
  });

  it("maps BOOLEAN to INTEGER", () => {
    expect(getSQLiteType({ type: "BOOLEAN" })).toBe("INTEGER");
  });

  it("maps FLOAT to REAL", () => {
    expect(getSQLiteType({ type: "FLOAT" })).toBe("REAL");
  });

  it("maps DOUBLE to REAL", () => {
    expect(getSQLiteType({ type: "DOUBLE" })).toBe("REAL");
  });

  it("maps VARCHAR to TEXT", () => {
    expect(getSQLiteType({ type: "VARCHAR" })).toBe("TEXT");
  });

  it("maps DATE to TEXT", () => {
    expect(getSQLiteType({ type: "DATE" })).toBe("TEXT");
  });

  it("maps ENUM to TEXT with CHECK constraint", () => {
    const result = getSQLiteType({
      type: "ENUM",
      name: "status",
      values: ["active", "inactive"],
    });
    expect(result).toContain("TEXT CHECK");
    expect(result).toContain("'active'");
    expect(result).toContain("'inactive'");
  });

  it("maps unknown types to BLOB", () => {
    expect(getSQLiteType({ type: "BLOB" })).toBe("BLOB");
    expect(getSQLiteType({ type: "SOME_UNKNOWN" })).toBe("BLOB");
  });
});

describe("getTypeString", () => {
  describe("MySQL", () => {
    it("returns the type name for simple types", () => {
      expect(
        getTypeString({ type: "INT", name: "id" }, DB.GENERIC, DB.MYSQL),
      ).toBe("INT");
    });

    it("converts UUID to VARCHAR(36)", () => {
      expect(
        getTypeString({ type: "UUID", name: "uid" }, DB.GENERIC, DB.MYSQL),
      ).toBe("VARCHAR(36)");
    });

    it("includes size for sized types", () => {
      expect(
        getTypeString(
          { type: "VARCHAR", name: "name", size: "100" },
          DB.GENERIC,
          DB.MYSQL,
        ),
      ).toBe("VARCHAR(100)");
    });

    it("formats ENUM with values", () => {
      const result = getTypeString(
        { type: "ENUM", name: "status", values: ["a", "b"] },
        DB.GENERIC,
        DB.MYSQL,
      );
      expect(result).toBe('ENUM("a", "b")');
    });
  });

  describe("PostgreSQL", () => {
    it("returns lowercase type names", () => {
      expect(
        getTypeString({ type: "INT", name: "id" }, DB.GENERIC, DB.POSTGRES),
      ).toBe("int");
    });

    it("converts INT with increment to serial", () => {
      expect(
        getTypeString(
          { type: "INT", name: "id", increment: true },
          DB.GENERIC,
          DB.POSTGRES,
        ),
      ).toBe("serial");
    });

    it("converts BIGINT with increment to bigserial", () => {
      expect(
        getTypeString(
          { type: "BIGINT", name: "id", increment: true },
          DB.GENERIC,
          DB.POSTGRES,
        ),
      ).toBe("bigserial");
    });

    it("converts TIMESTAMP to TIMESTAMPTZ", () => {
      expect(
        getTypeString(
          { type: "TIMESTAMP", name: "ts" },
          DB.GENERIC,
          DB.POSTGRES,
        ),
      ).toBe("TIMESTAMPTZ");
    });
  });

  describe("MSSQL", () => {
    it("converts BOOLEAN to BIT", () => {
      expect(
        getTypeString(
          { type: "BOOLEAN", name: "active" },
          DB.GENERIC,
          DB.MSSQL,
        ),
      ).toBe("BIT");
    });

    it("converts VARCHAR to NVARCHAR with size", () => {
      expect(
        getTypeString(
          { type: "VARCHAR", name: "name", size: 100 },
          DB.GENERIC,
          DB.MSSQL,
        ),
      ).toBe("NVARCHAR(100)");
    });

    it("converts BLOB to VARBINARY(MAX)", () => {
      expect(
        getTypeString(
          { type: "BLOB", name: "data" },
          DB.GENERIC,
          DB.MSSQL,
        ),
      ).toBe("VARBINARY(MAX)");
    });
  });

  describe("Oracle SQL", () => {
    it("converts VARCHAR to VARCHAR2 with size", () => {
      expect(
        getTypeString(
          { type: "VARCHAR", name: "name", size: "100" },
          DB.GENERIC,
          DB.ORACLESQL,
        ),
      ).toBe("VARCHAR2(100)");
    });

    it("converts TEXT to CLOB", () => {
      expect(
        getTypeString(
          { type: "TEXT", name: "body" },
          DB.GENERIC,
          DB.ORACLESQL,
        ),
      ).toBe("CLOB");
    });

    it("converts BIGINT to NUMBER with default precision", () => {
      expect(
        getTypeString(
          { type: "BIGINT", name: "big" },
          DB.GENERIC,
          DB.ORACLESQL,
        ),
      ).toBe("NUMBER(38,0)");
    });
  });
});
