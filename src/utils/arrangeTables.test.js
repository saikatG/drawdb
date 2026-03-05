import { describe, it, expect } from "vitest";
import { arrangeTables } from "./arrangeTables";

function makeDiagram(tableCount, relationships = []) {
  const tables = Array.from({ length: tableCount }, (_, i) => ({
    id: i,
    name: `table_${i}`,
    x: 0,
    y: 0,
    fields: [
      { id: 0, name: "id", type: "INT" },
      { id: 1, name: "name", type: "VARCHAR" },
    ],
    indices: [],
    comment: "",
    color: "#175e7a",
  }));
  return { tables, relationships };
}

function dist(a, b) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function rectsOverlap(a, b, width = 200) {
  const ah = 100;
  const bh = 100;
  return (
    a.x < b.x + width &&
    a.x + width > b.x &&
    a.y < b.y + bh &&
    a.y + ah > b.y
  );
}

describe("arrangeTables", () => {
  it("handles empty diagram", () => {
    const diagram = { tables: [], relationships: [] };
    arrangeTables(diagram);
    expect(diagram.tables).toEqual([]);
  });

  it("places a single table at a positive position", () => {
    const diagram = makeDiagram(1);
    arrangeTables(diagram);
    expect(diagram.tables[0].x).toBeGreaterThanOrEqual(0);
    expect(diagram.tables[0].y).toBeGreaterThanOrEqual(0);
  });

  it("places all tables at non-negative coordinates", () => {
    const diagram = makeDiagram(6);
    arrangeTables(diagram);
    for (const t of diagram.tables) {
      expect(t.x).toBeGreaterThanOrEqual(0);
      expect(t.y).toBeGreaterThanOrEqual(0);
    }
  });

  it("does not overlap tables", () => {
    const diagram = makeDiagram(5);
    arrangeTables(diagram, 200);
    for (let i = 0; i < diagram.tables.length; i++) {
      for (let j = i + 1; j < diagram.tables.length; j++) {
        expect(rectsOverlap(diagram.tables[i], diagram.tables[j], 200)).toBe(
          false,
        );
      }
    }
  });

  it("places connected tables closer than unconnected ones", () => {
    const diagram = makeDiagram(4, [
      { startTableId: 0, endTableId: 1 },
    ]);
    arrangeTables(diagram);

    const connectedDist = dist(diagram.tables[0], diagram.tables[1]);
    const unconnectedDist = dist(diagram.tables[0], diagram.tables[3]);
    expect(connectedDist).toBeLessThan(unconnectedDist);
  });

  it("produces integer coordinates", () => {
    const diagram = makeDiagram(4, [
      { startTableId: 0, endTableId: 1 },
    ]);
    arrangeTables(diagram);
    for (const t of diagram.tables) {
      expect(Number.isInteger(t.x)).toBe(true);
      expect(Number.isInteger(t.y)).toBe(true);
    }
  });

  it("works with many tables and relationships", () => {
    const rels = [];
    for (let i = 0; i < 9; i++) {
      rels.push({ startTableId: i, endTableId: i + 1 });
    }
    const diagram = makeDiagram(10, rels);
    arrangeTables(diagram);

    for (const t of diagram.tables) {
      expect(t.x).toBeGreaterThanOrEqual(0);
      expect(t.y).toBeGreaterThanOrEqual(0);
    }
  });

  it("handles tables with no relationships", () => {
    const diagram = makeDiagram(4);
    arrangeTables(diagram);
    const positions = diagram.tables.map((t) => `${t.x},${t.y}`);
    const unique = new Set(positions);
    expect(unique.size).toBe(4);
  });
});
