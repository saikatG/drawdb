import {
  tableColorStripHeight,
  tableFieldHeight,
  tableHeaderHeight,
} from "../data/constants";

function getTableHeight(table) {
  return (
    table.fields.length * tableFieldHeight +
    tableHeaderHeight +
    tableColorStripHeight
  );
}

export function arrangeTables(diagram, tableWidth = 200) {
  const tables = diagram.tables;
  const relationships = diagram.relationships ?? [];
  const n = tables.length;
  if (n === 0) return;

  if (n === 1) {
    tables[0].x = 50;
    tables[0].y = 50;
    return;
  }

  const adjacency = new Set();
  for (const r of relationships) {
    adjacency.add(`${r.startTableId}-${r.endTableId}`);
    adjacency.add(`${r.endTableId}-${r.startTableId}`);
  }
  const connected = (a, b) =>
    adjacency.has(`${a.id}-${b.id}`);

  const heights = tables.map(getTableHeight);
  const padding = 60;

  // Initialize positions in a circle to avoid starting all at origin
  const radius = Math.max(200, n * 50);
  for (let i = 0; i < n; i++) {
    const angle = (2 * Math.PI * i) / n;
    tables[i].x = radius * Math.cos(angle) + radius;
    tables[i].y = radius * Math.sin(angle) + radius;
  }

  const vx = new Float64Array(n);
  const vy = new Float64Array(n);

  const repulsionStrength = 80000;
  const attractionStrength = 0.005;
  const idealEdgeLength = tableWidth + padding;
  const centerStrength = 0.01;
  const damping = 0.85;
  const iterations = 300;

  let cx = 0;
  let cy = 0;

  for (let iter = 0; iter < iterations; iter++) {
    const temperature = 1 - iter / iterations;
    const maxDisplacement = Math.max(5, 100 * temperature);

    cx = 0;
    cy = 0;
    for (let i = 0; i < n; i++) {
      cx += tables[i].x;
      cy += tables[i].y;
    }
    cx /= n;
    cy /= n;

    for (let i = 0; i < n; i++) {
      vx[i] = 0;
      vy[i] = 0;
    }

    // Repulsion (all pairs)
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let dx = tables[i].x - tables[j].x;
        let dy = tables[i].y - tables[j].y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 1) {
          dx = (Math.random() - 0.5) * 2;
          dy = (Math.random() - 0.5) * 2;
          dist = 1;
        }

        // Increase repulsion when tables would overlap
        const minDist =
          (tableWidth + padding) * 0.5 + (heights[i] + heights[j]) * 0.25;
        const effectiveRepulsion =
          dist < minDist
            ? repulsionStrength * 3
            : repulsionStrength;

        const force = effectiveRepulsion / (dist * dist);
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        vx[i] += fx;
        vy[i] += fy;
        vx[j] -= fx;
        vy[j] -= fy;
      }
    }

    // Attraction (connected pairs)
    for (const r of relationships) {
      const i = tables.findIndex((t) => t.id === r.startTableId);
      const j = tables.findIndex((t) => t.id === r.endTableId);
      if (i === -1 || j === -1 || i === j) continue;

      const dx = tables[j].x - tables[i].x;
      const dy = tables[j].y - tables[i].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 1) continue;

      const displacement = dist - idealEdgeLength;
      const force = attractionStrength * displacement;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      vx[i] += fx;
      vy[i] += fy;
      vx[j] -= fx;
      vy[j] -= fy;
    }

    // Centering
    for (let i = 0; i < n; i++) {
      vx[i] += (cx - tables[i].x) * centerStrength;
      vy[i] += (cy - tables[i].y) * centerStrength;
    }

    // Apply velocities with damping and clamping
    for (let i = 0; i < n; i++) {
      vx[i] *= damping;
      vy[i] *= damping;
      const mag = Math.sqrt(vx[i] * vx[i] + vy[i] * vy[i]);
      if (mag > maxDisplacement) {
        vx[i] = (vx[i] / mag) * maxDisplacement;
        vy[i] = (vy[i] / mag) * maxDisplacement;
      }
      tables[i].x += vx[i];
      tables[i].y += vy[i];
    }
  }

  // Shift so all positions are non-negative with some margin
  let minX = Infinity;
  let minY = Infinity;
  for (let i = 0; i < n; i++) {
    if (tables[i].x < minX) minX = tables[i].x;
    if (tables[i].y < minY) minY = tables[i].y;
  }
  const margin = 40;
  for (let i = 0; i < n; i++) {
    tables[i].x = Math.round(tables[i].x - minX + margin);
    tables[i].y = Math.round(tables[i].y - minY + margin);
  }
}
