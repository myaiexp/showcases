// difference: a country without the area within a radius of its capital
import { area, cellToBoundary, count, difference, lonLatToCell, polygonToCells, sphericalCap, uncompact, union } from 'a5-js';
import { geoCircle } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city, countryPolygons } from '../../shared/world.ts';

const RES = 8;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Blue: Spain as a covering. The capital cap is subtracted; its radius is the dashed circle.' });
  const map = createMap(stage, { center: city('Madrid'), km: stage.preview ? 1500 : 1300 });

  const spain = countryPolygons('Spain').map((p) => polygonToCells(p, RES)).reduce((a, b) => union(a, b));
  const madrid = lonLatToCell(city('Madrid'), RES);
  const ring = (covering: BigUint64Array): LonLat[][] => Array.from(uncompact(covering), (c) => cellToBoundary(c));

  let km = 150;
  let outside: LonLat[][] = [];
  let removed: LonLat[][] = [];

  const update = (): void => {
    const cap = sphericalCap(madrid, km * 1000);
    const rest = difference(spain, cap); // cells of the first covering that are not in the second
    outside = ring(rest);
    removed = ring(difference(spain, rest));
    stage.say(`difference leaves ${count(rest)} of ${count(spain)} cells (${Math.round(area(rest) / 1e6).toLocaleString('en-US')} km²)`);
    stage.info(`outside = difference(polygonToCells(spain, ${RES}), sphericalCap(madrid, ${km * 1000}))\n→ ${count(rest)} cells, ${(area(rest) / 1e6).toFixed(0)} km²\nspain alone: ${count(spain)} cells, ${(area(spain) / 1e6).toFixed(0)} km²`);
    map.redraw();
  };

  map.render(() => {
    map.cells(outside, { fill: 'rgba(80,150,255,0.7)', stroke: 'rgba(10,15,25,0.5)', width: 0.5 });
    map.cells(removed, { fill: 'rgba(255,90,80,0.35)', stroke: 'rgba(255,140,120,0.5)', width: 0.5 });
    map.shape(geoCircle().center(city('Madrid')).radius(km / 111.195)(), { stroke: 'rgba(255,255,255,0.85)', width: 1.2, dash: [5, 4] });
  });

  stage.slider('Radius (km)', { min: 0, max: 500, step: 10, value: km, onInput: (v) => ((km = v), update()) });
  update();
  if (stage.preview) stage.every(450, (i) => ((km = 20 + Math.round(240 * (1 + Math.sin(i / 4)) / 2) * 1.5), update()));
  return stage.dispose;
};

export default mount;
