// Two countries and a spherical cap combined with union, intersect, difference
import { area, cellToBoundary, count, difference, intersect, lonLatToCell, polygonToCells, sphericalCap, uncompact, union } from 'a5-js';
import { geoCircle } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city, countryPolygons } from '../../shared/world.ts';

const RES = 8;
const rings = (covering: BigUint64Array): LonLat[][] => Array.from(uncompact(covering), (id) => cellToBoundary(id));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The gold cells are the result of the chosen operation.' });
  const map = createMap(stage, { center: [-5, 40], km: stage.preview ? 2300 : 2000 });

  // A country is a multi-polygon: cover each polygon, then union the parts.
  const cover = (name: string): BigUint64Array =>
    countryPolygons(name).map((p) => polygonToCells(p, RES)).reduce((a, b) => union(a, b));
  const spain = cover('Spain');
  const portugal = cover('Portugal');
  const madrid = lonLatToCell(city('Madrid'), RES);
  const spainRings = rings(spain);
  const portugalRings = rings(portugal);

  let km = 350;
  let cap = sphericalCap(madrid, km * 1000);
  const ops = [
    { name: 'union(spain, portugal)', run: () => union(spain, portugal) },
    { name: 'intersect(spain, cap)', run: () => intersect(spain, cap) },
    { name: 'difference(spain, cap)', run: () => difference(spain, cap) },
    { name: 'difference(cap, spain)', run: () => difference(cap, spain) },
  ];
  let op = 0;
  let cache = new Map<number, { result: BigUint64Array; rings: LonLat[][] }>();
  const current = (): { result: BigUint64Array; rings: LonLat[][] } => {
    if (!cache.has(op)) {
      const result = ops[op]!.run();
      cache.set(op, { result, rings: rings(result) });
    }
    return cache.get(op)!;
  };

  const update = (): void => {
    const { result } = current();
    stage.say(`${ops[op]!.name}: ${count(result)} cells, ${Math.round(area(result) / 1e6).toLocaleString()} km²`);
    stage.info(
      `spain = union of polygonToCells per polygon → ${count(spain)} cells\nportugal → ${count(portugal)} cells\n` +
        `cap = sphericalCap(madrid, ${km * 1000}) → ${count(cap)} cells\n${ops[op]!.name} → ${count(result)} cells, ${result.length - 1} stored`,
    );
    map.redraw();
  };

  map.render(() => {
    map.cells(spainRings, { fill: 'rgba(80,140,230,0.35)', stroke: 'rgba(120,170,255,0.3)', width: 0.5 });
    map.cells(portugalRings, { fill: 'rgba(235,140,70,0.38)', stroke: 'rgba(255,180,110,0.3)', width: 0.5 });
    map.cells(current().rings, { fill: 'rgba(255,215,90,0.85)', stroke: 'rgba(40,30,0,0.5)', width: 0.5 });
    const circle = geoCircle().center(city('Madrid')).radius(km / 111.2)();
    map.shape(circle, { stroke: 'rgba(255,255,255,0.8)', width: 1.2, dash: [5, 4] });
  });

  let auto = true;
  stage.select('Operation', {
    options: ops.map((o, i) => ({ value: i, label: o.name })),
    value: op,
    onChange: (v) => {
      auto = false;
      op = v;
      update();
    },
  });
  stage.slider('Cap radius (km)', {
    min: 100, max: 800, step: 50, value: km,
    onInput: (v) => {
      auto = false;
      km = v;
      cap = sphericalCap(madrid, km * 1000);
      cache = new Map();
      update();
    },
  });
  stage.every(2200, (i) => {
    if (!auto && !stage.preview) return;
    op = (i + 1) % ops.length;
    update();
  });
  update();
  return stage.dispose;
};

export default mount;
