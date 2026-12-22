// A line through cell centres in ID order follows the space-filling curve
import { cellToBoundary, cellToLonLat, polygonToCells, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, lls } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

type Ring = ReturnType<typeof cellToBoundary>;
const BANDS = 12;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A finer resolution makes the curve longer but no less continuous.' });
  const map = createMap(stage, { center: [2.5, 48.75], km: stage.preview ? 520 : 480, drag: false });
  const region = lls([[1, 47.5], [4, 47.5], [4, 50], [1, 50]]);

  let res = 8;
  let rings: Ring[] = [];
  let centres: [number, number][] = [];
  let bands: Ring[][] = [];
  let head = 0;
  let hold = 0;
  const build = (): void => {
    // polygonToCells sorts by ID, and uncompact keeps that order: this is the curve order.
    const ids = [...uncompact(polygonToCells(region, res))];
    rings = ids.map((c) => cellToBoundary(c));
    centres = ids.map((c) => cellToLonLat(c));
    head = 0;
    bands = Array.from({ length: BANDS }, () => []);
  };

  map.render(() => {
    map.cells(rings, { stroke: 'rgba(160,190,230,0.2)', width: 0.5 });
    bands.forEach((band, b) => map.cells(band, { fill: `hsla(${b * 28},80%,58%,0.5)` }));
    const n = Math.floor(head);
    map.line(centres.slice(0, n + 1), { stroke: 'rgba(255,255,255,0.7)', width: 1.2 });
    map.line(centres.slice(Math.max(0, n - 12), n + 1), { stroke: '#fff', width: 2.6 });
    if (centres[n]) map.dot(centres[n]!, 4, '#fff', '#ff9d3c');
  });

  stage.select('resolution', {
    options: [7, 8, 9, 10].map((v) => ({ value: v, label: `${v}` })),
    value: res,
    onChange: (v) => ((res = v), build()),
  });
  build();
  let shown = 0;
  stage.frame((_t, dt) => {
    if (head >= rings.length) {
      hold += dt;
      if (hold > 1.8) {
        build();
        hold = 0;
        shown = 0;
      }
    } else {
      head = Math.min(rings.length, head + (dt * rings.length) / 14);
    }
    for (; shown < Math.min(rings.length, Math.floor(head) + 1); shown++) bands[Math.floor((shown * BANDS) / rings.length)]!.push(rings[shown]!);
    stage.say(`${Math.min(shown, rings.length)} of ${rings.length} cells, in ID order`);
    stage.info(`uncompact(polygonToCells(region, ${res})) → ${rings.length} cells\nthe line joins cellToLonLat(id) of consecutive IDs`);
    map.redraw();
  });
  return stage.dispose;
};

export default mount;
