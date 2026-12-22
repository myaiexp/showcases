// A country's compacted covering coloured by resolution vs uncompacted cells
import { cellToBoundary, count, getResolution, isCompactionMarker, polygonToCells, uncompact, union } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city, countryPolygons } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Compacted cells are mixed-size parents: they overlap and leave gaps when drawn, as the docs warn. Uncompact before drawing.',
  });
  const map = createMap(stage, { center: city('Madrid'), km: stage.preview ? 1500 : 1400 });

  let res = stage.preview ? 8 : 9;
  let showCompact = true;
  let shown = 0;
  let stored: { res: number; ring: LonLat[] }[] = [];
  let flat: LonLat[][] = [];
  let total = 0n;

  const build = (): void => {
    const covering = countryPolygons('Spain').map((p) => polygonToCells(p, res)).reduce((a, b) => union(a, b));
    total = count(covering);
    // The array holds mixed resolutions and ends with the compaction marker, which has no boundary: skip it.
    stored = Array.from(covering)
      .filter((id) => !isCompactionMarker(id))
      .map((id) => ({ res: getResolution(id), ring: cellToBoundary(id) }));
    flat = Array.from(uncompact(covering), (id) => cellToBoundary(id));
    shown = 0;
    const byRes = new Map<number, number>();
    for (const s of stored) byRes.set(s.res, (byRes.get(s.res) ?? 0) + 1);
    stage.info(
      `polygonToCells + union at resolution ${res}\ncount(covering) = ${total} cells\nstored: ${stored.length} cells (+1 marker): ` +
        [...byRes].map(([r, n]) => `${n}×res ${r}`).join(', '),
    );
  };

  const hue = (r: number): number => 200 - (r - 3) * 30;
  map.render(() => {
    if (showCompact) {
      // Cells in stored (curve) order, revealed a few at a time; same-resolution cells share one path.
      const byRes = new Map<number, LonLat[][]>();
      for (const s of stored.slice(0, Math.floor(shown))) {
        if (!byRes.has(s.res)) byRes.set(s.res, []);
        byRes.get(s.res)!.push(s.ring);
      }
      for (const [r, rings] of byRes) {
        map.cells(rings, { fill: `hsla(${hue(r)}, 80%, 55%, 0.55)`, stroke: `hsla(${hue(r)}, 90%, 80%, 0.9)`, width: 0.8 });
      }
      stage.say(`compacted: ${stored.length} stored cells of ${new Set(stored.map((c) => c.res)).size} sizes, standing for ${total}`);
    } else {
      map.cells(flat, { fill: 'rgba(110,200,170,0.5)', stroke: 'rgba(20,40,40,0.6)', width: 0.5 });
      stage.say(`uncompacted: ${flat.length} cells, all resolution ${res}, no overlaps or gaps`);
    }
  });

  stage.select('View', {
    options: [{ value: true, label: 'compacted (stored)' }, { value: false, label: 'uncompacted' }],
    value: showCompact,
    onChange: (v) => {
      showCompact = v;
      shown = 0;
    },
  });
  stage.slider('Resolution', { min: 7, max: 9, step: 1, value: res, onInput: (v) => ((res = v), build()) });
  build();

  let held = 0;
  stage.frame((_t, dt) => {
    shown += dt * stored.length * 0.6;
    if (shown > stored.length) held += dt;
    // Cards flip between the two views on their own.
    if (stage.preview && held > 2.2) {
      showCompact = !showCompact;
      held = 0;
      shown = 0;
    }
    map.redraw();
  });
  return stage.dispose;
};

export default mount;
