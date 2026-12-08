// A country of islands: one polygonToCells per polygon, combined with union
import { cellToBoundary, count, polygonToCells, uncompact, union } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { countryPolygons, ll } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each polygon of Indonesia is covered on its own, then the parts are merged into one covering.' });
  const map = createMap(stage, { center: ll(118, -2), km: stage.preview ? 6800 : 6400 });

  let res = stage.preview ? 5 : 6;
  let parts: { covering: BigUint64Array; rings: LonLat[][] }[] = [];
  let merged: LonLat[][] = [];
  let step = 0; // 0..parts.length parts shown one by one, then parts.length + 1 shows the union

  const build = (): void => {
    // polygonToCells takes one polygon, so a multi-polygon is covered part by part.
    parts = countryPolygons('Indonesia').map((polygon) => {
      const covering = polygonToCells(polygon, res);
      return { covering, rings: Array.from(uncompact(covering), (c) => cellToBoundary(c)) };
    });
    const all = parts.map((p) => p.covering).reduce((a, b) => union(a, b));
    merged = Array.from(uncompact(all), (c) => cellToBoundary(c));
    step = 0;
    stage.info(
      `polygons: ${parts.length}\nper polygon: ${parts.map((p) => count(p.covering)).join(' + ')}\nunion(...) → ${count(all)} cells at resolution ${res} (${all.length} stored)`,
    );
  };

  map.render(() => {
    if (step > parts.length) {
      map.cells(merged, { fill: 'rgba(255,205,90,0.8)', stroke: 'rgba(40,30,0,0.5)', width: 0.5 });
      stage.say(`union of ${parts.length} polygons: ${merged.length} cells in one covering`);
      return;
    }
    parts.slice(0, step).forEach((p, i) => map.cells(p.rings, { fill: `hsla(${(i * 137) % 360}, 75%, 58%, 0.75)`, stroke: 'rgba(10,15,25,0.5)', width: 0.5 }));
    stage.say(`polygon ${step} of ${parts.length}: its own covering`);
  });

  stage.slider('Resolution', { min: 4, max: 7, step: 1, value: res, onInput: (v) => ((res = v), build(), map.redraw()) });
  stage.button('Replay', { onClick: () => ((step = 0), map.redraw()) });
  build();
  stage.every(stage.preview ? 450 : 600, () => {
    step = step > parts.length ? 0 : step + 1;
    map.redraw();
  });
  return stage.dispose;
};

export default mount;
