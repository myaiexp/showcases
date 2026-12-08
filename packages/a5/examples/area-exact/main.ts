// area(covering) is count × cellArea, set against the polygon's own area
import { area, cellArea, cellToBoundary, count, coveringResolution, polygonToCells, uncompact, union } from 'a5-js';
import { geoArea } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { countryPolygons, countryShape } from '../../shared/world.ts';

const EARTH_M = 6371008.8;
const COUNTRIES = ['Switzerland', 'Portugal', 'Iceland', 'Italy', 'Spain'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Cells are drawn up to a few thousand; beyond that only the numbers update.' });
  const map = createMap(stage, { km: 600 });

  let name = 'Switzerland';
  let res = 7;
  let rings: LonLat[][] = [];

  const update = (): void => {
    const shape = countryShape(name);
    const covering = countryPolygons(name).map((p) => polygonToCells(p, res)).reduce((a, b) => union(a, b));
    const m2 = area(covering); // exact: the cell count times the area of one cell
    const truth = geoArea(shape) * EARTH_M * EARTH_M;
    const n = count(covering);
    rings = n <= 6000n ? Array.from(uncompact(covering), (c) => cellToBoundary(c)) : [];
    stage.say(`${name} at resolution ${res}: covering ${(m2 / 1e6).toFixed(0)} km² vs polygon ${(truth / 1e6).toFixed(0)} km² (${(((m2 - truth) / truth) * 100).toFixed(2)}%)`);
    stage.info(
      `count(covering) = ${n}n   cellArea(${coveringResolution(covering)}) = ${cellArea(res).toFixed(2)} m²\ncount × cellArea = ${(Number(n) * cellArea(res)).toFixed(0)} m²\narea(covering) = ${m2.toFixed(0)} m²   (identical up to rounding)\n` +
        `d3 geoArea(polygon) × R² = ${truth.toFixed(0)} m²`,
    );
    map.fit(shape, 1.15); // redraws
  };

  map.render(() => {
    map.shape(countryShape(name), { fill: 'rgba(255,255,255,0.08)', stroke: 'rgba(255,255,255,0.7)', width: 1.2 });
    map.cells(rings, { fill: 'rgba(100,190,255,0.55)', stroke: 'rgba(10,15,25,0.4)', width: 0.4 });
  });

  stage.select('Country', { options: COUNTRIES.map((c) => ({ value: c, label: c })), value: name, onChange: (v) => ((name = v), update()) });
  stage.slider('Resolution', { min: 4, max: 12, step: 1, value: res, onInput: (v) => ((res = v), update()) });
  update();
  if (stage.preview) stage.every(900, (i) => ((res = 4 + (i % 6)), update()));
  return stage.dispose;
};

export default mount;
