// cm.group: translate and rotate children; groups nest, so moons ride on planets
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

interface Planet {
  r: number;
  size: number;
  speed: number;
  phase: number;
  hue: number;
  moons: { r: number; speed: number; phase: number }[];
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const k = Math.min(width, height) / 440;
  const planets: Planet[] = [
    { r: 60, size: 8, speed: 1.6, phase: 0, hue: 30, moons: [] },
    { r: 105, size: 12, speed: 1.0, phase: 2, hue: 200, moons: [{ r: 22, speed: 4, phase: 0 }] },
    { r: 155, size: 14, speed: 0.6, phase: 4, hue: 150, moons: [{ r: 26, speed: 3, phase: 1 }, { r: 38, speed: -2, phase: 3 }] },
    { r: 205, size: 10, speed: 0.35, phase: 1, hue: 280, moons: [{ r: 20, speed: 5, phase: 2 }] },
  ].map((p) => ({ ...p, r: p.r * k, size: p.size * k, moons: p.moons.map((m) => ({ ...m, r: m.r * k })) }));

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    const sun = root.datum(0).append(cm.group, { x: width / 2, y: height / 2 });
    sun.append(cm.circle, { x: 0, y: 0, r: 16 * k, fill: '#fcd34d' });
    const orbit = sun.data(() => planets);
    orbit.append(cm.circle, { x: 0, y: 0, r: (p) => p.r, fill: 'transparent', stroke: '#252b38' });
    const arm = orbit.append(cm.group, { x: 0, y: 0, rotate: (p) => p.phase + t * p.speed });
    arm.append(cm.circle, { x: (p) => p.r, y: 0, r: (p) => p.size, fill: (p) => `hsl(${p.hue}, 75%, 62%)` });
    // Children of a planet's own group: translated to the planet, then one rotated group per moon.
    arm
      .append(cm.group, { x: (p) => p.r, y: 0 })
      .data((p) => p.moons)
      .append(cm.group, { rotate: (m) => m.phase + t * m.speed })
      .append(cm.circle, { x: (m) => m.r, y: 0, r: 4 * k, fill: '#e6edf3' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
