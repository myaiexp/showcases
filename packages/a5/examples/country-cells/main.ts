// polygonToCells per polygon of a country, merged with union
import { cellArea, cellToBoundary, count, polygonToCells, union, uncompact } from 'a5-js';
import { geoArea } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { countryPolygons, countryShape } from '../../shared/world.ts';

const COUNTRIES = ['Germany', 'Italy', 'Japan', 'Chile', 'Egypt', 'Spain', 'New Zealand', 'Kenya', 'Brazil', 'India', 'Sweden', 'Argentina'];
const TOUR = ['Italy', 'Japan', 'Chile', 'Egypt', 'Germany'];
const TARGET = 1100; // cells, about

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a country. Islands and exclaves are separate polygons, merged by union.' });
  const map = createMap(stage, { center: [10, 30], drag: false });

  let rings: ReturnType<typeof cellToBoundary>[] = [];
  const show = (name: string): void => {
    const shape = countryShape(name);
    const area = geoArea({ type: 'Feature', properties: {}, geometry: shape }) * 6371008.8 ** 2; // m²
    // The finest resolution whose cells still number about TARGET: each level quarters the cell area.
    let res = 3;
    while (res < 14 && area / cellArea(res + 1) <= TARGET) res++;
    const polys = countryPolygons(name);
    // polygonToCells takes one polygon, [outer, ...holes], so a multi-polygon is a loop and a union.
    let covering = polygonToCells(polys[0]!, res);
    for (const p of polys.slice(1)) covering = union(covering, polygonToCells(p, res));
    rings = [...uncompact(covering)].map((c) => cellToBoundary(c));
    map.fit(shape, 1.5);
    stage.say(`${name}: ${rings.length} cells at resolution ${res}`);
    stage.info(`${polys.length} polygon${polys.length === 1 ? '' : 's'} → polygonToCells(polygon, ${res}) for each, merged with union\ncount(covering) = ${count(covering)} cells of ${(cellArea(res) / 1e6).toPrecision(3)} km²`);
  };

  map.render(() => {
    map.shape(countryShape(current), { stroke: '#ffd27a', width: 1.5 });
    map.cells(rings, { fill: 'rgba(80,190,170,0.45)', stroke: 'rgba(170,240,220,0.6)', width: 0.5 });
  });
  let current = 'Germany';
  const pick = (name: string): void => {
    current = name;
    show(name);
    map.redraw();
  };
  stage.select('country', { options: COUNTRIES.map((c) => ({ value: c, label: c })), value: current, onChange: pick });
  if (stage.preview) stage.every(2600, (i) => pick(TOUR[i % TOUR.length]!));
  pick(current);
  return stage.dispose;
};

export default mount;
