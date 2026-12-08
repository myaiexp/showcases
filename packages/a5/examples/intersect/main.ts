// intersect: two spherical caps drift across each other, shared cells lit
import { area, cellToBoundary, count, intersect, lonLatToCell, sphericalCap, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { ll } from '../../shared/world.ts';

const RES = 7;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Blue and orange are two caps. Where they share cells, intersect() returns exactly those, in gold.' });
  const map = createMap(stage, { center: ll(10, 48), km: stage.preview ? 3600 : 3200 });

  let radiusKm = 600;
  let paused = false;
  let time = 0;
  const rings = new Map<bigint, LonLat[]>();
  const ringOf = (c: bigint): LonLat[] => rings.get(c) ?? (rings.set(c, cellToBoundary(c)), rings.get(c)!);
  const draw = (covering: BigUint64Array): LonLat[][] => Array.from(uncompact(covering), ringOf);

  let last = { a: 0n, b: 0n };
  const update = (a: bigint, b: bigint): void => {
    last = { a, b };
    const capA = sphericalCap(a, radiusKm * 1000);
    const capB = sphericalCap(b, radiusKm * 1000);
    const both = intersect(capA, capB);
    cells = { a: draw(capA), b: draw(capB), both: draw(both) };
    stage.say(`intersect: ${count(both)} shared cells, ${Math.round(area(both) / 1e6).toLocaleString('en-US')} km²`);
    stage.info(`capA = sphericalCap(a, ${radiusKm * 1000}) → ${count(capA)} cells\ncapB = sphericalCap(b, ${radiusKm * 1000}) → ${count(capB)} cells\nintersect(capA, capB) → ${count(both)} cells, area ${(area(both) / 1e6).toFixed(0)} km²`);
    map.redraw();
  };
  let cells = { a: [] as LonLat[][], b: [] as LonLat[][], both: [] as LonLat[][] };

  map.render(() => {
    map.cells(cells.a, { fill: 'rgba(80,150,255,0.55)', stroke: 'rgba(10,15,25,0.4)', width: 0.4 });
    map.cells(cells.b, { fill: 'rgba(255,150,60,0.55)', stroke: 'rgba(10,15,25,0.4)', width: 0.4 });
    map.cells(cells.both, { fill: 'rgba(255,225,110,0.95)', stroke: 'rgba(60,40,0,0.6)', width: 0.5 });
  });

  stage.slider('Radius (km)', { min: 200, max: 1000, step: 50, value: radiusKm, onInput: (v) => ((radiusKm = v), update(last.a, last.b)) });
  stage.toggle('Pause', { checked: false, onChange: (v) => (paused = v) });
  stage.frame((_t, dt) => {
    if (!paused) time += dt;
    // Two centres circling each other; a cap only changes when its centre crosses into a new cell.
    const a = lonLatToCell(ll(10 - 9 * Math.cos(time * 0.5), 48 + 3 * Math.sin(time * 0.7)), RES);
    const b = lonLatToCell(ll(10 + 9 * Math.cos(time * 0.5), 48 - 4 * Math.sin(time * 0.6)), RES);
    if (a !== last.a || b !== last.b) update(a, b);
  });
  return stage.dispose;
};

export default mount;
