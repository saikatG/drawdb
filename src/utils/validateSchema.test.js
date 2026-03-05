import { describe, it, expect } from "vitest";
import { jsonDiagramIsValid, ddbDiagramIsValid } from "./validateSchema";

const minimalValidDiagram = {
  tables: [
    {
      id: 1,
      name: "users",
      x: 0,
      y: 0,
      fields: [
        {
          id: 1,
          name: "id",
          type: "INT",
          default: "",
          check: "",
          primary: true,
          unique: false,
          notNull: true,
          increment: true,
          comment: "",
        },
      ],
      comment: "",
      indices: [],
      color: "#175e7a",
    },
  ],
  relationships: [],
  notes: [],
  subjectAreas: [],
};

describe("jsonDiagramIsValid", () => {
  it("accepts a valid minimal diagram", () => {
    expect(jsonDiagramIsValid(minimalValidDiagram)).toBe(true);
  });

  it("accepts a diagram with optional fields", () => {
    const diagram = {
      ...minimalValidDiagram,
      title: "My Diagram",
      database: "mysql",
      types: [],
      enums: [],
    };
    expect(jsonDiagramIsValid(diagram)).toBe(true);
  });

  it("rejects an empty object (missing required arrays)", () => {
    expect(jsonDiagramIsValid({})).toBe(false);
  });

  it("rejects when tables is not an array", () => {
    expect(jsonDiagramIsValid({ ...minimalValidDiagram, tables: "bad" })).toBe(
      false,
    );
  });

  it("rejects a table missing required fields", () => {
    const bad = {
      ...minimalValidDiagram,
      tables: [{ id: 1 }],
    };
    expect(jsonDiagramIsValid(bad)).toBe(false);
  });

  it("rejects invalid color format", () => {
    const bad = {
      ...minimalValidDiagram,
      tables: [{ ...minimalValidDiagram.tables[0], color: "red" }],
    };
    expect(jsonDiagramIsValid(bad)).toBe(false);
  });
});

describe("ddbDiagramIsValid", () => {
  it("accepts a valid ddb diagram", () => {
    const ddb = {
      author: "test",
      project: "proj",
      title: "Test",
      date: "2024-01-01",
      ...minimalValidDiagram,
    };
    expect(ddbDiagramIsValid(ddb)).toBe(true);
  });

  it("accepts without the ddb-specific fields (they are optional)", () => {
    expect(ddbDiagramIsValid(minimalValidDiagram)).toBe(true);
  });
});
