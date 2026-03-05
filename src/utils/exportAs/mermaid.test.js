import { describe, it, expect } from "vitest";
import { jsonToMermaid } from "./mermaid";
import { DB } from "../../data/constants";

describe("jsonToMermaid", () => {
  const singleTableDiagram = {
    database: DB.GENERIC,
    tables: [
      {
        id: 1,
        name: "users",
        fields: [
          { name: "id", type: "INT", size: "" },
          { name: "name", type: "VARCHAR", size: "255" },
        ],
      },
    ],
    relationships: [],
  };

  it("starts with erDiagram", () => {
    expect(jsonToMermaid(singleTableDiagram)).toMatch(/^erDiagram/);
  });

  it("contains the table name", () => {
    const result = jsonToMermaid(singleTableDiagram);
    expect(result).toContain("users");
  });

  it("includes field types and names", () => {
    const result = jsonToMermaid(singleTableDiagram);
    expect(result).toContain("INT id");
    expect(result).toContain("VARCHAR(255) name");
  });

  it("does not append size when size is empty", () => {
    const result = jsonToMermaid(singleTableDiagram);
    expect(result).not.toContain("INT() id");
  });

  it("renders relationships between tables", () => {
    const diagram = {
      database: DB.GENERIC,
      tables: [
        {
          id: 1,
          name: "users",
          fields: [{ name: "id", type: "INT", size: "" }],
        },
        {
          id: 2,
          name: "posts",
          fields: [
            { name: "id", type: "INT", size: "" },
            { name: "user_id", type: "INT", size: "" },
          ],
        },
      ],
      relationships: [
        {
          startTableId: 2,
          endTableId: 1,
          cardinality: "one_to_many",
        },
      ],
    };
    const result = jsonToMermaid(diagram);
    expect(result).toContain("users");
    expect(result).toContain("posts");
    expect(result).toContain("||--o{");
    expect(result).toContain(": references");
  });

  it("handles diagram with no relationships", () => {
    const result = jsonToMermaid(singleTableDiagram);
    expect(result).not.toContain(": references");
  });
});
