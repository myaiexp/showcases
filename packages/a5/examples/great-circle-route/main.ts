// A plane flies a great-circle route, lighting lineStringToCells cells in order
import { cellEdgeLengthAvg, cellToBoundary, cellToLonLat, lineStringToCells } from 'a5-js';
import { geoDistance, geoInterpolate } from 'd3-geo';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city, type City } from '../../shared/world.ts';

type Ring = ReturnType<typeof cellToBoundary>;
const STOPS: City[] = ['London', 'New York', 'San Francisco', 'Tokyo', 'Singapore', 'Dubai', 'London'];
const FLIGHT = 34; // seconds for the whole loop

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The globe follows the plane. Change the resolution to see finer or coarser cells.' });
  const map = createMap(stage, { center: city('London'), km: stage.preview ? 9000 : 8000, drag: false });
  const route = STOPS.map(city);

  // Leg lengths on the sphere, so the plane covers the great-circle arcs at one speed.
  const legs = route.slice(1).map((to, i) => geoDistance(route[i]!, to));
  const total = legs.reduce((a, b) => a + b, 0);
  const planeAt = (f: number): [number, number] => {
    let d = f * total;
    for (let i = 0; i < legs.length; i++) {
      if (d <= legs[i]! || i === legs.length - 1) return geoInterpolate(route[i]!, route[i + 1]!)(Math.min(1, d / legs[i]!)) as [number, number];
      d -= legs[i]!;
    }
    return route[0]!;
  };

  let res = 5;
  let f = 0;
  let lit = 0;
  let rings: Ring[] = [];
  let ids: bigint[] = [];
  let centres: [number, number][] = [];
  const build = (): void => {
    // Uncompacted already, and not sorted: the cells come back in the order they were met along the route.
    ids = lineStringToCells(route, res);
    rings = ids.map((c) => cellToBoundary(c));
    centres = ids.map((c) => cellToLonLat(c));
    lit = 0;
  };

  map.render(() => {
    map.line(route, { stroke: 'rgba(255,255,255,0.25)', width: 1, dash: [4, 4] });
    const tail = Math.max(0, lit - 10);
    map.cells(rings.slice(0, tail), { fill: 'rgba(80,190,170,0.4)', stroke: 'rgba(150,235,215,0.5)', width: 0.7 });
    for (let i = tail; i < lit; i++) map.cell(rings[i]!, { fill: `rgba(255,${200 - (lit - i) * 8},90,0.85)`, stroke: '#ffe2a8', width: 0.8 });
    STOPS.slice(0, -1).forEach((name) => map.label(city(name), name, { dx: 7, size: 11 }));
    map.dot(planeAt(f), 4.5, '#fff', '#ff9d3c');
  });

  stage.slider('resolution', { min: 3, max: 6, step: 1, value: res, onInput: (v) => ((res = v), build()) });
  build();
  stage.frame((_t, dt) => {
    const before = f;
    f = (f + dt / FLIGHT) % 1;
    if (f < before) lit = 0;
    const plane = planeAt(f);
    // The list follows the route only roughly (it zig-zags across the line), so look for the cell
    // under the plane among the neighbours of where the distance travelled puts us in the list.
    const base = Math.floor(f * ids.length);
    let best = (cellEdgeLengthAvg(res) / 6371008.8) * 1.5;
    let near = base;
    for (let i = Math.max(0, base - 20); i < Math.min(ids.length, base + 40); i++) {
      const d = geoDistance(centres[i]!, plane);
      if (d < best) {
        best = d;
        near = Math.max(near, i);
      }
    }
    lit = Math.max(lit, near);
    map.view(plane);
    stage.say(`${lit} of ${ids.length} cells lit`);
    stage.info(`lineStringToCells([London, New York, San Francisco, Tokyo, Singapore, Dubai, London], ${res})\n→ ${ids.length} cells, in discovery order; ${lit} reached so far`);
  });
  return stage.dispose;
};

export default mount;
