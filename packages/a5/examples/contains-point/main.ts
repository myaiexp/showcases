// contains: a point indexed at the covering's resolution, tested against it
import { cellToBoundary, contains, coveringResolution, lonLatToCell, polygonToCells, uncompact, union } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { countryPolygons, ll } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A point drifts around Spain. Click to place it yourself; the button lets it drift again.' });
  const map = createMap(stage, { center: ll(-3.5, 40), km: stage.preview ? 1700 : 1500 });

  const spain = countryPolygons('Spain').map((p) => polygonToCells(p, stage.preview ? 7 : 8)).reduce((a, b) => union(a, b));
  const res = coveringResolution(spain); // the resolution the point has to be indexed at
  const rings = Array.from(uncompact(spain), (c) => cellToBoundary(c));

  let point: LonLat = ll(-3.5, 40);
  let drifting = true;
  let inside = false;
  let pointRing: LonLat[] = [];

  const test = (): void => {
    // A cell at any other resolution would throw; lonLatToCell at the covering's own resolution always matches.
    const cell = lonLatToCell(point, res);
    inside = contains(spain, cell);
    pointRing = cellToBoundary(cell);
    stage.say(inside ? `contains → true: the point's cell is part of the covering` : 'contains → false: outside the covering');
    stage.info(`res = coveringResolution(spain) → ${res}\ncell = lonLatToCell([${point[0].toFixed(2)}, ${point[1].toFixed(2)}], ${res})\ncontains(spain, cell) → ${inside}`);
    map.redraw();
  };

  map.render(() => {
    map.cells(rings, { fill: inside ? 'rgba(90,210,140,0.55)' : 'rgba(80,140,230,0.4)', stroke: 'rgba(10,15,25,0.4)', width: 0.4 });
    map.cell(pointRing, { fill: inside ? 'rgba(255,255,255,0.9)' : 'rgba(255,110,90,0.95)', stroke: '#fff', width: 1.2 });
    map.dot(point, 3, '#0b1220', '#fff');
  });

  map.onClick((at) => {
    drifting = false;
    point = at;
    test();
  });
  stage.button('Drift', { onClick: () => (drifting = true) });
  let time = 0;
  stage.frame((_t, dt) => {
    if (!drifting) return;
    time += dt;
    point = ll(-3.5 + 9 * Math.cos(time * 0.45), 40 + 6 * Math.sin(time * 0.7));
    test();
  });
  return stage.dispose;
};

export default mount;
