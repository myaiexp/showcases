// cellToBoundary: the vertices of one cell, numbered in the order they come back
import { cellEdgeLengthAvg, cellToBoundary, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city, type City } from '../../shared/world.ts';

const TOUR: City[] = ['Paris', 'Cairo', 'Tokyo', 'Lima', 'Sydney'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the map to pick another cell.' });
  const map = createMap(stage, { center: city('Paris'), drag: false });

  let res = 6;
  let ring: ReturnType<typeof cellToBoundary> = [];
  const pick = (at: LonLat): void => {
    ring = cellToBoundary(lonLatToCell(at, res));
    map.view(at, Math.min(40000, (cellEdgeLengthAvg(res) / 1000) * (stage.preview ? 6 : 4)));
    stage.say(`${ring.length} points: ${ring.length - 1} vertices, and the first one repeated to close the ring`);
    stage.info(`cellToBoundary(cell) → ${ring.length} points\n${ring.map((p, i) => `${i}: [${p[0].toFixed(3)}, ${p[1].toFixed(3)}]`).join('\n')}`);
    map.redraw();
  };

  map.render(() => {
    map.cell(ring, { fill: 'rgba(90,150,230,0.3)', stroke: '#9cc8ff', width: 2 });
    const c = map.project(map.center);
    ring.slice(0, -1).forEach((v, i) => {
      map.dot(v, 4, '#ffd27a', '#0b1220');
      // Push each number outward from the cell's middle so it does not sit on the edge.
      const p = map.project(v);
      if (!p || !c) return;
      const d = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1;
      map.label(v, String(i), { dx: ((p[0] - c[0]) / d) * 11, dy: ((p[1] - c[1]) / d) * 11, align: 'center', size: stage.preview ? 11 : 13 });
    });
  });
  stage.slider('resolution', { min: 2, max: 12, step: 1, value: res, onInput: (v) => ((res = v), pick(map.center)) });
  map.onClick(pick);
  pick(city('Paris'));
  if (stage.preview) stage.every(2200, (i) => pick(city(TOUR[i % TOUR.length]!)));
  return stage.dispose;
};

export default mount;
