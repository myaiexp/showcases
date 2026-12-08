// One origin as a pentagon of pentagons, then all 12 as a dodecahedron
import { cellToBoundary, cellToLonLat, cellToSubcells, getRes0Cells, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';

const PHASES = ['one origin, resolution 2', 'one origin, resolution 3', 'all 12 origins, resolution 2'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Colour is the quintant: five slices of each pentagon, 60 in all. Drag to turn the globe.' });
  const map = createMap(stage, { center: [0, 20], km: 8500 });

  const origins = getRes0Cells();
  // Cells whose centres lie inside an origin: they tile it exactly, so it reads as one pentagon.
  const tiles = (origin: bigint, res: number): LonLat[][][] => {
    const byQuintant: LonLat[][][] = [[], [], [], [], []];
    for (const c of uncompact(cellToSubcells(origin, res))) byQuintant[Number(c >> 58n) % 5]!.push(cellToBoundary(c));
    return byQuintant;
  };
  const first = origins[1]!; // the pentagon the view starts on
  const one = [tiles(first, 2), tiles(first, 3)];
  const all = origins.map((o) => tiles(o, 2));

  let phase = 0;
  let target = { c: cellToLonLat(first), km: 8500 };
  let auto = true;

  const setPhase = (p: number): void => {
    phase = p;
    target = p < 2 ? { c: cellToLonLat(first), km: 8500 } : { c: map.center, km: 14000 };
    stage.say(PHASES[p]!);
    stage.info(
      p < 2
        ? `cellToSubcells(origin, ${p + 2}) → ${one[p]!.flat().length} cells: the pentagon of the origin, tiled by irregular pentagons`
        : `getRes0Cells() → ${origins.length} origins; their subcells at resolution 2 (${all.flat(2).length} cells) cover the whole globe`,
    );
  };

  map.render(() => {
    const colours = (q: number, alpha: number, hue: number): string => `hsla(${hue + q * 14}, 70%, ${42 + q * 7}%, ${alpha})`;
    if (phase < 2) {
      for (let q = 0; q < 5; q++) {
        map.cells(one[phase]![q]!, { fill: colours(q, 0.8, 25 + q * 62), stroke: 'rgba(10,15,25,0.8)', width: 1 });
      }
    } else {
      all.forEach((cells, i) => {
        for (let q = 0; q < 5; q++) {
          map.cells(cells[q]!, { fill: colours(q, 0.8, (i * 30) % 360), stroke: 'rgba(10,15,25,0.7)', width: 0.7 });
        }
      });
    }
  });

  stage.select('Show', {
    options: PHASES.map((p, i) => ({ value: i, label: p })),
    value: 0,
    onChange: (v) => ((auto = false), setPhase(v)),
  });
  setPhase(0);
  stage.every(stage.preview ? 2400 : 3200, (i) => auto && setPhase((i + 1) % 3));

  // Ease the zoom and keep the last view turning once every origin is on show.
  let km = 8500;
  let cx = 0;
  let cy = 20;
  stage.frame((_t, dt) => {
    const k = 1 - Math.exp(-dt * 2.5);
    km *= Math.pow(target.km / km, k);
    if (phase < 2) {
      cx += (target.c[0] - cx) * k;
      cy += (target.c[1] - cy) * k;
    } else cx += dt * 14;
    map.view([cx, cy], km);
  });
  return stage.dispose;
};

export default mount;
