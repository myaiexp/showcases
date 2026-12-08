// A cellular automaton on pentagons, neighbours from gridDisk or gridDiskVertex
import { cellToBoundary, gridDisk, gridDiskVertex, lonLatToCell, sphericalCap, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';
import { rng } from '../../shared/random.ts';

const RES = 10;
// B2/S23: a dead cell with 2 alive neighbours is born, an alive one with 2 or 3 survives.
// Conway's B3/S23 dies out on pentagons, which only have 5 edge neighbours.
const BORN = new Set([2]);
const STAY = new Set([2, 3]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a cell to flip it.' });
  const map = createMap(stage, { center: city('Paris'), km: stage.preview ? 300 : 330, drag: false });
  const rand = rng(5);

  const centre = lonLatToCell(city('Paris'), RES);
  const ids = [...uncompact(sphericalCap(centre, 120_000))];
  const index = new Map(ids.map((c, i) => [c, i]));
  const rings = ids.map((c) => cellToBoundary(c));
  const neighbours = (disk: (c: bigint, k: number) => BigUint64Array): number[][] =>
    ids.map((c) => [...uncompact(disk(c, 1))].filter((n) => n !== c && index.has(n)).map((n) => index.get(n)!));
  const byEdge = neighbours(gridDisk);
  let byVertex: number[][] | null = null;

  let vertex = false;
  let alive: boolean[] = [];
  let born = new Set<number>();
  let gen = 0;
  let quiet = 0;
  const reseed = (): void => {
    alive = ids.map(() => rand() < 0.3);
    born = new Set();
    gen = 0;
    quiet = 0;
  };
  const step = (): void => {
    const nb = vertex ? (byVertex ??= neighbours(gridDiskVertex)) : byEdge;
    const next = alive.map((on, i) => {
      const n = nb[i]!.reduce((s, j) => s + (alive[j] ? 1 : 0), 0);
      return on ? STAY.has(n) : BORN.has(n);
    });
    born = new Set(next.flatMap((on, i) => (on && !alive[i] ? [i] : [])));
    const changed = next.reduce((s, on, i) => s + (on !== alive[i] ? 1 : 0), 0);
    alive = next;
    gen++;
    quiet = changed < 4 ? quiet + 1 : 0;
    const left = alive.filter(Boolean).length;
    if (left < ids.length * 0.02 || quiet > 6 || gen > 200) reseed();
    stage.say(`generation ${gen}: ${left} of ${ids.length} cells alive`);
    stage.info(`neighbours: ${vertex ? 'gridDiskVertex(cell, 1)' : 'gridDisk(cell, 1)'}, ${nb[0]!.length}–${Math.max(...nb.map((n) => n.length))} per cell\nrule B2/S23, ${ids.length} cells at resolution ${RES}, generation ${gen}`);
    map.redraw();
  };

  map.render(() => {
    map.cells(rings, { stroke: 'rgba(160,190,230,0.18)', width: 0.4 });
    map.cells(rings.filter((_, i) => alive[i] && !born.has(i)), { fill: 'rgba(70,200,170,0.65)' });
    map.cells(rings.filter((_, i) => born.has(i)), { fill: 'rgba(255,200,90,0.9)' });
  });

  stage.toggle('vertex neighbours', { checked: vertex, onChange: (v) => ((vertex = v), reseed()) });
  stage.button('Reseed', { onClick: () => (reseed(), map.redraw()) });
  map.onClick((at) => {
    const i = index.get(lonLatToCell(at, RES));
    if (i !== undefined) (alive[i] = !alive[i], map.redraw());
  });
  reseed();
  step();
  stage.every(stage.preview ? 220 : 170, step);
  return stage.dispose;
};

export default mount;
