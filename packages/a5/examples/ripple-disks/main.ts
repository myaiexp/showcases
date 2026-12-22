// Raindrops: each drop's gridDisk rings expand outward and fade, several at once
import { cellToBoundary, gridDisk, lonLatToCell, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap, ll, type LonLat } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city } from '../../shared/world.ts';
import { rng } from '../../shared/random.ts';

type Ring = ReturnType<typeof cellToBoundary>;
const RES = 9;
const SPEED = 3; // rings per second
const TAIL = 2.4; // rings that stay visible behind the front

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the pond to make it rain on one spot.' });
  const paris = city('Paris');
  const map = createMap(stage, { center: paris, km: stage.preview ? 230 : 260, drag: false });
  const rand = rng(11);

  let K = 7;
  const cache = new Map<bigint, Ring[][]>();
  // Ring j is the disk of j hops minus the disk of j - 1 hops (both uncompacted).
  const ringsOf = (centre: bigint): Ring[][] => {
    let hit = cache.get(centre);
    if (!hit) {
      hit = [];
      let inner = new Set<bigint>();
      for (let j = 0; j <= K; j++) {
        const disk = [...uncompact(gridDisk(centre, j))];
        hit.push(disk.filter((c) => !inner.has(c)).map((c) => cellToBoundary(c)));
        inner = new Set(disk);
      }
      cache.set(centre, hit);
    }
    return hit;
  };

  interface Drop {
    rings: Ring[][];
    age: number;
    hue: number;
  }
  let drops: Drop[] = [];
  const drop = (at: LonLat): void => {
    if (drops.length < 7) drops.push({ rings: ringsOf(lonLatToCell(at, RES)), age: 0, hue: 170 + rand() * 120 });
  };
  const spot = (): LonLat => ll(paris[0] + (rand() - 0.5) * 1.1, paris[1] + (rand() - 0.5) * 0.7);

  map.render(() => {
    for (const d of drops) {
      const front = d.age * SPEED;
      d.rings.forEach((ring, j) => {
        const behind = front - j;
        if (behind < 0 || behind > TAIL) return;
        const a = 0.85 * (1 - behind / TAIL);
        map.cells(ring, { fill: `hsla(${d.hue},85%,60%,${a * 0.6})`, stroke: `hsla(${d.hue},90%,78%,${a})`, width: 1 });
      });
    }
  });

  stage.slider('rings per drop', { min: 3, max: 9, step: 1, value: K, onInput: (v) => {
    K = v;
    cache.clear();
    drops = [];
  } });
  map.onClick((at) => drop(at));
  let next = 0;
  stage.frame((_t, dt) => {
    next -= dt;
    if (next <= 0) (drop(spot()), (next = 0.5 + rand() * 0.7));
    for (const d of drops) d.age += dt;
    drops = drops.filter((d) => d.age * SPEED < K + TAIL);
    stage.say(`${drops.length} drops rippling`);
    stage.info(`ring j = uncompact(gridDisk(cell, j)) minus uncompact(gridDisk(cell, j - 1)), j = 0 … ${K}\nres ${RES} cells, ${drops.length} drops at once`);
    map.redraw();
  });
  return stage.dispose;
};

export default mount;
