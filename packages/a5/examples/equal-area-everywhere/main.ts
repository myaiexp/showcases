// Every cell of a resolution has the same cellArea, however a map stretches it
import { cellArea, cellToBoundary, cellToLonLat, getRes0Cells, cellToChildren, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { ll } from '../../shared/world.ts';

/** Planar area of a ring on the flat map, in square degrees, unwrapped around its centre longitude. */
function flatArea(ring: LonLat[], centreLon: number): number {
  const pts = ring.map(([lon, lat]) => [((lon - centreLon + 540) % 360) - 180, lat] as const);
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j]![0] * pts[i]![1] - pts[i]![0] * pts[j]![1];
  return Math.abs(a / 2);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Flat map: the cells near the poles look huge. They are not: every cell has the same cellArea.' });
  const map = createMap(stage, { view: 'world', graticule: true });

  let res = 3;
  let trueArea = false; // false: coloured by apparent area on this map; true: by cellArea (all equal)
  let cells: { ring: LonLat[]; ratio: number }[] = [];
  const marks = [ll(0, 0), ll(0, 45), ll(0, 78)];
  let markRings: LonLat[][] = [];

  const build = (): void => {
    // Every cell at the resolution, from the 12 resolution-0 cells down (the world cell is their parent).
    const ids = getRes0Cells().flatMap((c) => cellToChildren(c, res));
    const rings = ids.map((id) => ({ ring: cellToBoundary(id), lon: cellToLonLat(id)[0] }));
    const flat = rings.map((r) => flatArea(r.ring, r.lon));
    const base = Math.min(...flat);
    cells = rings.map((r, i) => ({ ring: r.ring, ratio: flat[i]! / base }));
    markRings = marks.map((m) => cellToBoundary(lonLatToCell(m, res)));
    stage.info(
      `cellArea(${res}) = ${(cellArea(res) / 1e6).toFixed(0)} km² for all ${ids.length} cells\n` +
        marks.map((m) => `cell at lat ${m[1]}: cellArea ${(cellArea(res) / 1e6).toFixed(0)} km², drawn ${(flatArea(cellToBoundary(lonLatToCell(m, res)), m[0]) / base).toFixed(1)}× the smallest`).join('\n'),
    );
  };

  map.render(() => {
    const levels: LonLat[][][] = Array.from({ length: 10 }, () => []);
    for (const c of cells) levels[Math.min(9, Math.floor(Math.log2(Math.max(1, c.ratio)) * 3))]!.push(c.ring);
    levels.forEach((rings, i) => {
      const hue = 215 - (i / 9) * 215;
      const apparent = `hsla(${hue}, 75%, 52%, 0.9)`;
      map.cells(rings, { fill: trueArea ? 'hsla(170, 55%, 42%, 0.9)' : apparent , stroke: 'rgba(8,14,24,0.55)', width: 0.5 });
    });
    for (const r of markRings) map.cell(r, { stroke: '#fff', width: 2 });
    stage.say(trueArea ? `coloured by cellArea(${res}): the same ${(cellArea(res) / 1e6).toFixed(0)} km² everywhere` : 'coloured by size on this flat map: stretched near the poles');
  });

  stage.slider('Resolution', { min: 1, max: 4, step: 1, value: res, onInput: (v) => ((res = v), build(), map.redraw()) });
  stage.toggle('True area', { checked: false, onChange: (v) => ((trueArea = v), map.redraw()) });
  build();
  map.redraw();
  if (stage.preview) stage.every(2200, (i) => ((trueArea = i % 2 === 1), map.redraw()));
  return stage.dispose;
};

export default mount;
