// Reeds: a few clusters at the pond's edge, each blade swaying on its own slow tween; drawn over everything
import { gsap } from 'gsap';
import type { Pond } from './geometry.ts';
import { sv } from './svg.ts';

const { random } = gsap.utils;
const CLUSTERS = [2.45, 3.55, -0.7]; // angles around the rim
const PER = 5;

interface Blade {
  g: SVGGElement;
  cluster: number;
  dx: number;
  lean: number;
  tall: number;
}

export interface Reeds {
  layout(p: Pond): void;
}

export function createReeds(layer: SVGGElement, ctx: gsap.Context): Reeds {
  const blades: Blade[] = [];
  CLUSTERS.forEach((_, cluster) => {
    for (let i = 0; i < PER; i++) {
      const g = sv('g', { class: 'reed' }, layer);
      const bend = random(-14, 14);
      sv('path', { d: `M0 0Q${bend * 0.4} -50 ${bend} -100`, fill: 'none', stroke: i % 2 ? '#5a8a49' : '#46753f', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      if (i === 1 || (cluster === 0 && i === 3)) sv('ellipse', { cx: bend * 0.92, cy: -86, rx: 3.8, ry: 12, fill: '#6b4a2f', transform: `rotate(${bend * 0.4} ${bend} -100)` }, g);
      gsap.set(g, { svgOrigin: '0 0' });
      blades.push({ g, cluster, dx: random(-12, 12), lean: random(-16, 16), tall: random(0.7, 1.15) });
    }
  });

  // The sway is long-lived, so it belongs to the context
  ctx.add(() => {
    for (const b of blades) {
      gsap.fromTo(b.g, { rotation: b.lean - 3 }, { rotation: b.lean + 3, duration: random(2.6, 4.8), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: random(0, 2) });
    }
  });

  return {
    layout(p) {
      const h = gsap.utils.clamp(34, 120, p.u * 0.6);
      for (const b of blades) {
        const base = p.edge(CLUSTERS[b.cluster]!, 1.01);
        gsap.set(b.g, { x: base.x + b.dx * (p.u / 140), y: base.y, scale: (h / 100) * b.tall });
      }
    },
  };
}
