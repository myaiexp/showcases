// The docs' processing flow: cover, combine and measure, one step at a time
import { area, cellToBoundary, contains, count, difference, intersect, lonLatToCell, polygonToCells, sphericalCap, uncompact, union } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { countryPolygons, ll } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Gold is the result of the current step. The dim cells are the pieces the steps start from.' });
  const map = createMap(stage, { center: ll(8, 48.5), km: stage.preview ? 2100 : 1800 });

  const RES = stage.preview ? 7 : 8;
  const cover = (name: string): BigUint64Array => countryPolygons(name).map((p) => polygonToCells(p, RES)).reduce((a, b) => union(a, b));
  const bern = lonLatToCell(ll(7.447, 46.948), RES);
  const luxembourg = lonLatToCell(ll(6.132, 49.611), RES);
  const munich = ll(11.575, 48.137);

  // Construct coverings, then the set operations, in the order the docs give them.
  const france = cover('France');
  const germany = cover('Germany');
  const nearBern = sphericalCap(bern, 400_000);
  const nearLuxembourg = sphericalCap(luxembourg, 150_000);
  const franceAndGermany = union(france, germany);
  const alsoCloseToBern = intersect(franceAndGermany, nearBern);
  const butFarFromLuxembourg = difference(alsoCloseToBern, nearLuxembourg);

  const steps: { call: string; result: BigUint64Array }[] = [
    { call: `france = polygonToCells(…, ${RES})`, result: france },
    { call: `germany = polygonToCells(…, ${RES})`, result: germany },
    { call: 'nearBern = sphericalCap(bern, 400_000)', result: nearBern },
    { call: 'nearLuxembourg = sphericalCap(luxembourg, 150_000)', result: nearLuxembourg },
    { call: 'union(france, germany)', result: franceAndGermany },
    { call: 'intersect(franceAndGermany, nearBern)', result: alsoCloseToBern },
    { call: 'difference(alsoCloseToBern, nearLuxembourg)', result: butFarFromLuxembourg },
    { call: 'area(…) and contains(…, munich)', result: butFarFromLuxembourg },
  ];
  const ringsOf = (c: BigUint64Array): LonLat[][] => Array.from(uncompact(c), (id) => cellToBoundary(id));
  const backdrop = ringsOf(union(franceAndGermany, nearBern));
  const cache = new Map<number, LonLat[][]>();
  const inside = contains(butFarFromLuxembourg, lonLatToCell(munich, RES));

  let step = 0;
  const show = (i: number): void => {
    step = i;
    const s = steps[i]!;
    if (!cache.has(i)) cache.set(i, ringsOf(s.result));
    stage.say(i === 7 ? `${(area(s.result) / 1e6).toFixed(0)} km², Munich inside: ${inside}` : `${s.call} → ${count(s.result)} cells`);
    stage.info(steps.slice(0, i + 1).map((t, j) => `${j + 1}. ${t.call}${j < 7 ? ` → ${count(t.result)} cells (${t.result.length} stored)` : ` → ${(area(t.result) / 1e6).toFixed(0)} km², contains → ${inside}`}`).join('\n'));
    map.redraw();
  };

  map.render(() => {
    map.cells(backdrop, { fill: 'rgba(120,150,190,0.22)', stroke: 'rgba(10,15,25,0.25)', width: 0.3 });
    map.cells(cache.get(step) ?? [], { fill: 'rgba(255,205,90,0.85)', stroke: 'rgba(40,30,0,0.45)', width: 0.4 });
    if (step === 7) map.dot(munich, 5, inside ? '#6fd49a' : '#ff6f5e', '#fff');
  });

  let auto = true;
  const slider = stage.slider('Step', { min: 1, max: steps.length, step: 1, value: 1, onInput: (v) => ((auto = false), show(v - 1)) });
  stage.every(1500, (i) => {
    if (!auto) return;
    slider?.set((i % steps.length) + 1);
    show(i % steps.length);
  });
  show(0);
  return stage.dispose;
};

export default mount;
