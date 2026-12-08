// uncompact: each stored parent of a covering expands into its cells
import { cellToBoundary, count, getResolution, isCompactionMarker, polygonToCells, uncompact, union } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { countryPolygons, ll } from '../../shared/world.ts';

const BUCKETS = 16;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Gold outline: the stored cell being expanded. Colours follow the curve from the first stored cell to the last.' });
  const map = createMap(stage, { center: ll(12.5, 42), km: stage.preview ? 1500 : 1300 });

  let res = stage.preview ? 7 : 8;
  let stored: bigint[] = [];
  let parts: LonLat[][][] = []; // parts[i]: boundaries of everything stored[i] expands to
  let marker = 0n;
  let total = 0n;
  let head = 0;

  const build = (): void => {
    const covering = countryPolygons('Italy').map((p) => polygonToCells(p, res)).reduce((a, b) => union(a, b));
    total = count(covering);
    marker = covering[covering.length - 1]!;
    stored = Array.from(covering).filter((c) => !isCompactionMarker(c));
    // One stored cell plus the marker is a covering of its own: uncompact reads the resolution from the marker.
    parts = stored.map((p) => Array.from(uncompact([p, marker]), (c) => cellToBoundary(c)));
    head = 0;
  };

  map.render(() => {
    const shown = Math.min(stored.length, Math.floor(head) + 1);
    const buckets: LonLat[][][] = Array.from({ length: BUCKETS }, () => []);
    for (let i = 0; i < shown; i++) buckets[Math.floor((i / stored.length) * BUCKETS)]!.push(...parts[i]!);
    buckets.forEach((rings, b) => map.cells(rings, { fill: `hsla(${(b / BUCKETS) * 300}, 80%, 55%, 0.7)`, stroke: 'rgba(10,15,25,0.5)', width: 0.5 }));
    const now = stored[Math.min(shown, stored.length) - 1];
    if (now !== undefined) map.cell(cellToBoundary(now), { stroke: '#ffd37a', width: 2.2 });
    const cells = parts.slice(0, shown).reduce((n, p) => n + p.length, 0);
    stage.say(`stored cell ${shown} of ${stored.length} (resolution ${now ? getResolution(now) : '-'}) → ${cells} of ${total} cells`);
    stage.info(`uncompact([stored[i], marker]) for each stored cell, in array order\nuncompact(covering) → ${total} cells at resolution ${res}, from ${stored.length} stored values`);
  });

  stage.slider('Resolution', { min: 6, max: 9, step: 1, value: res, onInput: (v) => ((res = v), build()) });
  build();
  let hold = 0;
  stage.frame((_t, dt) => {
    head += dt * Math.max(10, stored.length / 8);
    if (head > stored.length) hold += dt;
    if (hold > 2) {
      hold = 0;
      head = 0;
    }
    map.redraw();
  });
  return stage.dispose;
};

export default mount;
