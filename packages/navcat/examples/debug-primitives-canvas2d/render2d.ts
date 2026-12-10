// A tiny top-down canvas renderer for navcat DebugPrimitive lists
import { type DebugPrimitive, DebugPrimitiveType } from 'navcat';

type Project = (x: number, z: number) => [number, number];

const rgb = (c: number[], i: number): string =>
  `rgb(${Math.round(c[i * 3]! * 255)},${Math.round(c[i * 3 + 1]! * 255)},${Math.round(c[i * 3 + 2]! * 255)})`;

/** Draws each primitive from above: x across, z down, y ignored (boxes are sorted low to high). */
export function drawPrimitives(g: CanvasRenderingContext2D, primitives: DebugPrimitive[], project: Project, scale: number): void {
  for (const p of primitives) {
    g.globalAlpha = p.transparent ? (p.opacity ?? 1) : 1;
    if (p.type === DebugPrimitiveType.Triangles) {
      // one flat fill per triangle, in the colour of its first vertex
      for (let t = 0; t < p.indices.length; t += 3) {
        g.beginPath();
        for (let k = 0; k < 3; k++) {
          const v = p.indices[t + k]!;
          const [x, y] = project(p.positions[v * 3]!, p.positions[v * 3 + 2]!);
          if (k === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.closePath();
        g.fillStyle = rgb(p.colors, p.indices[t]!);
        g.fill();
      }
    } else if (p.type === DebugPrimitiveType.Lines) {
      g.lineWidth = 1;
      for (let i = 0; i < p.positions.length / 3; i += 2) {
        const [x0, y0] = project(p.positions[i * 3]!, p.positions[i * 3 + 2]!);
        const [x1, y1] = project(p.positions[i * 3 + 3]!, p.positions[i * 3 + 5]!);
        g.strokeStyle = rgb(p.colors, i);
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
      }
    } else if (p.type === DebugPrimitiveType.Points) {
      for (let i = 0; i < p.positions.length / 3; i++) {
        const [x, y] = project(p.positions[i * 3]!, p.positions[i * 3 + 2]!);
        g.fillStyle = rgb(p.colors, i);
        g.fillRect(x - 1, y - 1, 2, 2);
      }
    } else {
      const order = Array.from({ length: p.positions.length / 3 }, (_, i) => i).sort((a, b) => p.positions[a * 3 + 1]! - p.positions[b * 3 + 1]!);
      for (const i of order) {
        const [x, y] = project(p.positions[i * 3]!, p.positions[i * 3 + 2]!);
        const w = p.scales[i * 3]! * scale;
        const d = p.scales[i * 3 + 2]! * scale;
        g.fillStyle = rgb(p.colors, i);
        g.fillRect(x - w / 2, y - d / 2, w, d);
      }
    }
  }
  g.globalAlpha = 1;
}
