import { describe, it, expect } from "vitest";
import {
  defaultTypes,
  mysqlTypes,
  postgresTypes,
  sqliteTypes,
  mssqlTypes,
  mariadbTypes,
  oraclesqlTypes,
  dbToTypes,
} from "./datatypes";
import { DB } from "./constants";

const allTypeSets = [
  { name: "defaultTypes", types: defaultTypes, db: DB.GENERIC },
  { name: "mysqlTypes", types: mysqlTypes, db: DB.MYSQL },
  { name: "postgresTypes", types: postgresTypes, db: DB.POSTGRES },
  { name: "sqliteTypes", types: sqliteTypes, db: DB.SQLITE },
  { name: "mssqlTypes", types: mssqlTypes, db: DB.MSSQL },
  { name: "mariadbTypes", types: mariadbTypes, db: DB.MARIADB },
  { name: "oraclesqlTypes", types: oraclesqlTypes, db: DB.ORACLESQL },
];

describe("dbToTypes", () => {
  it("maps every DB constant to a type set", () => {
    Object.values(DB).forEach((db) => {
      expect(dbToTypes[db]).toBeTruthy();
    });
  });

  it("returns false for unknown databases", () => {
    expect(dbToTypes["nonexistent"]).toBe(false);
  });
});

describe.each(allTypeSets)("$name", ({ types }) => {
  const typeKeys = Object.keys(types);

  it("has at least one type", () => {
    expect(typeKeys.length).toBeGreaterThan(0);
  });

  it.each(typeKeys)("type %s has required properties", (key) => {
    const t = types[key];
    expect(t).toHaveProperty("type");
    expect(t).toHaveProperty("color");
    expect(t).toHaveProperty("checkDefault");
    expect(typeof t.checkDefault).toBe("function");
    expect(t).toHaveProperty("isSized");
    expect(t).toHaveProperty("hasPrecision");
  });

  it("returns false for unknown types", () => {
    expect(types["NONEXISTENT_TYPE_XYZ"]).toBe(false);
  });
});

describe("MYPRIMETYPE across all databases", () => {
  it.each(allTypeSets)(
    "exists in $name",
    ({ types }) => {
      expect(types["MYPRIMETYPE"]).toBeTruthy();
      expect(types["MYPRIMETYPE"].type).toBe("MYPRIMETYPE");
    },
  );

  it("accepts valid prime values as defaults", () => {
    const check = defaultTypes["MYPRIMETYPE"].checkDefault;
    ["1", "3", "5", "7", "9"].forEach((val) => {
      expect(check({ default: val })).toBe(true);
    });
  });

  it("rejects invalid values as defaults", () => {
    const check = defaultTypes["MYPRIMETYPE"].checkDefault;
    ["0", "2", "4", "6", "8", "10", "abc", ""].forEach((val) => {
      expect(check({ default: val })).toBe(false);
    });
  });
});

describe("checkDefault validation", () => {
  it("INT accepts integers", () => {
    expect(defaultTypes["INT"].checkDefault({ default: "42" })).toBe(true);
    expect(defaultTypes["INT"].checkDefault({ default: "-7" })).toBe(true);
  });

  it("INT rejects non-integers", () => {
    expect(defaultTypes["INT"].checkDefault({ default: "abc" })).toBe(false);
    expect(defaultTypes["INT"].checkDefault({ default: "3.14" })).toBe(false);
  });

  it("BOOLEAN accepts 0, 1, true, false", () => {
    const check = defaultTypes["BOOLEAN"].checkDefault;
    expect(check({ default: "0" })).toBe(true);
    expect(check({ default: "1" })).toBe(true);
    expect(check({ default: "TRUE" })).toBe(true);
    expect(check({ default: "false" })).toBe(true);
  });

  it("BOOLEAN rejects other values", () => {
    const check = defaultTypes["BOOLEAN"].checkDefault;
    expect(check({ default: "2" })).toBe(false);
    expect(check({ default: "yes" })).toBe(false);
  });

  it("ENUM accepts values in the field's values list", () => {
    const check = defaultTypes["ENUM"].checkDefault;
    expect(check({ default: "a", values: ["a", "b", "c"] })).toBe(true);
  });

  it("ENUM rejects values not in the list", () => {
    const check = defaultTypes["ENUM"].checkDefault;
    expect(check({ default: "d", values: ["a", "b", "c"] })).toBe(false);
  });

  it("VARCHAR validates against size when sized", () => {
    const check = mysqlTypes["VARCHAR"].checkDefault;
    expect(check({ default: "hi", size: 10 })).toBe(true);
    expect(check({ default: "a".repeat(300), size: 255 })).toBe(false);
  });
});
