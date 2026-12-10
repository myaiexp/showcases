// Terrain profile: Map.getElevationFast samples a line, a Shape draws it and a chart plots the heights
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Shape from '@giro3d/giro3d/entities/Shape.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const A = { x: -3200, y: -2600 };
const B = { x: 2600, y: 2200 };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview);

  const shape = new Shape({ color: '#ffd23f', showVertices: false, lineWidth: 3, showLineLabel: true, showVerticalLines: true });
  instance.add(shape);
  shape.floorElevation = 0;

  const chart = ctx.preview ? null : document.createElement('canvas');
  if (chart) {
    chart.width = 760;
    chart.height = 120;
    chart.style.cssText = 'width:100%;max-width:760px;border-radius:6px;background:#0d1117';
    stage.box.insertBefore(chart, stage.bar);
  }
  const sample = (n: number): void => {
    const pts: Vector3[] = [];
    // The terrain is sampled where its tiles are loaded, so early samples can be undefined.
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const x = A.x + (B.x - A.x) * t;
      const y = A.y + (B.y - A.y) * t;
      pts.push(new Vector3(x, y, (map.getElevationFast(x, y)?.elevation ?? 260) + 8));
    }
    shape.setPoints(pts);
    instance.notifyChange(shape);
    if (!chart) return;
    const g = chart.getContext('2d')!;
    g.clearRect(0, 0, chart.width, chart.height);
    const zs = pts.map((p) => p.z);
    const lo = Math.min(...zs);
    const hi = Math.max(...zs);
    g.beginPath();
    pts.forEach((p, i) => {
      const x = (i / (n - 1)) * chart.width;
      const y = chart.height - 8 - ((p.z - lo) / Math.max(1, hi - lo)) * (chart.height - 16);
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    g.strokeStyle = '#ffd23f';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#8b949e';
    g.font = '11px ui-monospace,monospace';
    g.fillText(`${Math.round(hi)} m`, 6, 14);
    g.fillText(`${Math.round(lo)} m`, 6, chart.height - 4);
  };
  // Tiles load progressively: resample as the terrain refines.
  const resample = (): void => sample(ctx.preview ? 60 : 120);
  stage.every(1500, resample);
  resample();

  stage.orbit(instance, { position: [-4800, -8200, 5200], target: [-300, -200, 700], spin: 0.4 });
  stage.say('getElevationFast(x, y) along a line: the Shape and the chart share the same samples');
  return stage.dispose;
};

export default mount;
