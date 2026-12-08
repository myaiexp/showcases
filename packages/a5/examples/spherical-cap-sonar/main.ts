// A sonar pulse of sphericalCap disks, each radius's new cells lit in turn
import { cellToBoundary, lonLatToCell, sphericalCap, uncompact } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createMap } from '../../shared/map.ts';
import { createStage } from '../../shared/stage.ts';
import { city, type City } from '../../shared/world.ts';

type Ring = ReturnType<typeof cellToBoundary>;
const RES = 8;
const STEPS = 6;
const PORTS: City[] = ['Paris', 'Madrid', 'Rome'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The slider sets how far the pulse reaches.' });
  const map = createMap(stage, { center: [4, 44.5], km: stage.preview ? 3200 : 3000, drag: false });

  let reach = 300; // km
  let sites: { name: City; rings: Ring[][]; all: Ring[] }[] = [];
  const build = (): void => {
    sites = PORTS.map((name) => {
      const centre = lonLatToCell(city(name), RES);
      let inner = new Set<bigint>();
      const rings: Ring[][] = [];
      for (let i = 1; i <= STEPS; i++) {
        // sphericalCap takes a radius in metres and covers every cell centred within it.
        const cap = [...uncompact(sphericalCap(centre, (reach * 1000 * i) / STEPS))];
        rings.push(cap.filter((c) => !inner.has(c)).map((c) => cellToBoundary(c)));
        inner = new Set(cap);
      }
      return { name, rings, all: rings.flat() };
    });
  };

  let clock = 0;
  map.render(() => {
    sites.forEach((s, k) => {
      map.cells(s.all, { stroke: 'rgba(120,200,255,0.15)', width: 0.5 });
      const head = (clock * 1.3 + k * 3.1) % (STEPS + 3);
      s.rings.forEach((ring, i) => {
        const a = head >= i ? Math.max(0, 1 - (head - i) / 3) : 0;
        if (a > 0.02) map.cells(ring, { fill: `rgba(70,230,170,${a * 0.65})`, stroke: `rgba(170,255,220,${a * 0.9})`, width: 0.8 });
      });
      map.dot(city(s.name), 3.5, '#fff', '#0b1220');
      map.label(city(s.name), s.name, { dx: 6, size: 11 });
    });
  });

  stage.slider('reach (km)', { min: 150, max: 450, step: 50, value: reach, format: (v) => `${v} km`, onInput: (v) => ((reach = v), build()) });
  build();
  stage.frame((_t, dt) => {
    clock += dt;
    stage.say(`sphericalCap radius up to ${reach} km around three cities`);
    stage.info(`sphericalCap(lonLatToCell(city, ${RES}), r) for r = ${reach / STEPS}, ${(2 * reach) / STEPS} … ${reach} km\neach ring = the cells added by that radius`);
    map.redraw();
  });
  return stage.dispose;
};

export default mount;
