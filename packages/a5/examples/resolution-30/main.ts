// The resolution 30 trick: three low-bit patterns, quintants 0 to 41 only
import { cellToBoundary, cellToChildren, getRes0Cells, getResolution, lonLatToCell } from 'a5-js';
import type { Mount } from '@/types.ts';
import { seeded } from '@/random.ts';
import { createMap, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { ll } from '../../shared/world.ts';
import { globePoints } from '../../shared/random.ts';

const CLASSES = [
  { name: 'pattern …1, quintants 0–31', color: 'rgba(90,160,255,0.6)' },
  { name: 'pattern …100, quintants 32–39', color: 'rgba(110,210,150,0.6)' },
  { name: 'pattern …10000, quintants 40–41', color: 'rgba(255,190,70,0.75)' },
  { name: 'quintants 42–59: falls back to resolution 29', color: 'rgba(255,100,90,0.6)' },
] as const;

/** Which of the four groups a quintant belongs to, by the docs' table. */
const classOf = (quintant: number): number => (quintant < 32 ? 0 : quintant < 40 ? 1 : quintant < 42 ? 2 : 3);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The 60 quintants coloured by how a resolution 30 cell inside them is stored. Click to index a point.' });
  const map = createMap(stage, { center: [10, 25] });

  // The 60 resolution 1 cells are the quintants; their top six bits are the quintant number.
  const quintants = getRes0Cells().flatMap((c) => cellToChildren(c));
  const byClass: LonLat[][][] = CLASSES.map(() => []);
  for (const q of quintants) byClass[classOf(Number(q >> 58n))]!.push(cellToBoundary(q, { segments: 6 }));

  let point: LonLat = ll(0, 0);
  const choose = (p: LonLat): void => {
    point = p;
    const id = lonLatToCell(p, 30);
    const res = getResolution(id);
    const q = Number(lonLatToCell(p, 1) >> 58n);
    // The low bits say how to read the rest: 1, 100 or 10000 add 0, 32 or 40 to the quintant field that remains.
    const pattern = (id & 1n) === 1n ? '1' : (id & 7n) === 4n ? '100' : (id & 31n) === 16n ? '10000' : 'none';
    stage.say(res === 30 ? `resolution 30 cell, low bits …${pattern}` : `quintant ${q} does not fit: the cell came back at resolution ${res}`);
    stage.info(
      `lonLatToCell(point, 30) → 0x${id.toString(16).padStart(16, '0')}\nlow bits …${(id & 31n).toString(2).padStart(5, '0')}  → pattern ${pattern}\nquintant of the point: ${q} → ${CLASSES[classOf(q)]!.name}\ngetResolution → ${res}\nblue = ${CLASSES[0]!.name}\ngreen = ${CLASSES[1]!.name}\namber = ${CLASSES[2]!.name}\nred = ${CLASSES[3]!.name}`,
    );
    map.redraw();
  };

  map.render(() => {
    byClass.forEach((rings, i) => map.cells(rings, { fill: CLASSES[i]!.color, stroke: 'rgba(10,15,25,0.7)', width: 0.8 }));
    map.dot(point, 5, '#fff', '#0b1220');
  });

  const rand = seeded(30);
  const samples = globePoints(rand, 40);
  map.onClick((at) => choose(at));
  stage.button('Random point', { onClick: () => choose(samples[Math.floor(rand() * samples.length)]!) });
  let n = 0;
  choose(samples[0]!);
  // Cards sample a new point every second, and the globe keeps turning.
  stage.every(1100, () => stage.preview && choose(samples[++n % samples.length]!));
  stage.frame((_t, dt) => {
    const c = map.center;
    map.view([c[0] + dt * 10, c[1]]);
  });
  return stage.dispose;
};

export default mount;
