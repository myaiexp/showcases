// sphericalCap: cells whose centres lie within a great-circle radius
import { cellToBoundary, cellToLonLat, count, lonLatToCell, sphericalCap, uncompact } from 'a5-js';
import { geoCircle } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';

// The docs ask for 500 km at resolution 10 (about 24,000 cells); this page stays within 100 km.
const RESOLUTION = 10;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the map to move the centre. The dashed circle is the radius you asked for.' });
  const map = createMap(stage, { center: city('Paris'), km: 150 });

  let centre = lonLatToCell(city('Paris'), RESOLUTION);
  let km = 40;
  let rings: LonLat[][] = [];

  const update = (): void => {
    const cap = sphericalCap(centre, km * 1000); // the radius is in metres
    rings = Array.from(uncompact(cap), (c) => cellToBoundary(c));
    stage.say(`radius ${km.toFixed(0)} km: ${count(cap)} cells`);
    stage.info(`sphericalCap(0x${centre.toString(16)}, ${km * 1000})\n→ ${count(cap)} cells at resolution ${RESOLUTION}, stored as ${cap.length} values\nthe cap keeps a cell when its centre is inside the circle, so the edge is ragged`);
    map.view(cellToLonLat(centre), Math.max(25, km * 2.8));
  };

  map.render(() => {
    map.cells(rings, { fill: 'rgba(90,170,255,0.55)', stroke: 'rgba(10,15,25,0.65)', width: 0.6 });
    map.shape(geoCircle().center(cellToLonLat(centre)).radius(km / 111.195)(), { stroke: 'rgba(255,230,120,0.95)', width: 1.5, dash: [6, 4] });
  });

  stage.slider('Radius (km)', { min: 2, max: 100, step: 1, value: km, onInput: (v) => ((km = v), update()) });
  map.onClick((at) => ((centre = lonLatToCell(at, RESOLUTION)), update()));
  update();
  if (stage.preview) stage.every(200, (i) => ((km = 10 + 30 * (1 + Math.sin(i / 7))), update()));
  return stage.dispose;
};

export default mount;
