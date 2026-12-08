// cellToLonLat: every cell has a centre, and a point snaps to its cell's
import { cellEdgeLengthAvg, cellToBoundary, cellToLonLat, gridDisk, lonLatToCell, uncompact } from 'a5-js';
import { geoDistance } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap, ll, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click anywhere near the cells to move the point.' });
  const map = createMap(stage, { center: city('Paris'), drag: false });

  let res = 8;
  let at: LonLat = ll(2.38, 48.87);
  let rings: ReturnType<typeof cellToBoundary>[] = [];
  let centres: LonLat[] = [];
  let snapped: LonLat = at;
  const update = (p: LonLat): void => {
    at = p;
    const cell = lonLatToCell(at, res);
    const around = [...uncompact(gridDisk(cell, 2))];
    rings = around.map((c) => cellToBoundary(c));
    centres = around.map((c) => cellToLonLat(c));
    snapped = cellToLonLat(cell);
    const km = geoDistance(at, snapped) * 6371;
    stage.say(`the point is ${km.toFixed(1)} km from its cell's centre`);
    stage.info(`cellToLonLat(lonLatToCell([${at[0].toFixed(4)}, ${at[1].toFixed(4)}], ${res}))\n→ [${snapped[0].toFixed(4)}, ${snapped[1].toFixed(4)}]`);
    map.redraw();
  };
  const frame = (): void => map.view(snapped, Math.min(40000, (cellEdgeLengthAvg(res) / 1000) * 6));

  map.render(() => {
    map.cells(rings, { fill: 'rgba(90,150,230,0.2)', stroke: 'rgba(160,200,255,0.7)', width: 1 });
    for (const c of centres) map.dot(c, 2.5, '#7fd6ff');
    map.line([at, snapped], { stroke: '#ffd27a', width: 1.5 });
    map.dot(snapped, 4.5, '#ffb347', '#0b1220');
    map.dot(at, 4, '#fff', '#0b1220');
  });
  stage.slider('resolution', { min: 4, max: 12, step: 1, value: res, onInput: (v) => ((res = v), update(at), frame()) });
  map.onClick(update);
  update(at);
  frame();

  if (stage.preview) {
    let t = 0;
    stage.frame((_t, dt) => {
      t += dt * 0.8;
      const r = (cellEdgeLengthAvg(res) / 1000) * 1.1;
      update(ll(snappedBase[0] + (r * Math.cos(t)) / 73, snappedBase[1] + (r * Math.sin(1.3 * t)) / 111));
    });
  }
  const snappedBase = ll(2.38, 48.87);
  return stage.dispose;
};

export default mount;
