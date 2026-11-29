// SVG getPointAtLength on a built path: dots ride the outline of each shape
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400 });
  const { width, height } = stage;
  const cx = width / 2;
  const cy = height / 2;
  const R = Math.min(width, height) * 0.38;

  const star: [number, number][] = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? R * 0.45 : R;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  const shapes = [
    { name: 'pathEllipse', d: cm.pathEllipse(cx, cy, R * 1.3, R * 0.7) },
    { name: 'pathRect', d: cm.pathRect(cx - R, cy - R * 0.7, R * 2, R * 1.4) },
    { name: 'pathPolygon', d: cm.pathPolygon(star) },
  ];

  const dots = 36;
  const holder = stage.show(document.createElement('div'));
  holder.style.cssText = `width:${width}px;height:${height}px`;
  let current = -1;
  let outline: SVGPathElement | null = null;
  let circles: SVGCircleElement[] = [];
  let total = 1;

  const build = (n: number): void => {
    const shape = shapes[n % shapes.length]!;
    const svg = cm.svg`<svg ${{ width, height }}>
      <path ${{ d: shape.d, fill: 'none', stroke: '#2f3646', stroke_width: 1.5 }}/>
      <circle ${{ data: Array.from({ length: dots }, (_, i) => i), r: 4, fill: (i: number) => `hsl(${(i / dots) * 300}, 90%, 65%)` }}/>
    </svg>`;
    holder.replaceChildren(svg);
    // The path must be in the document before it can be measured.
    outline = svg.querySelector('path');
    circles = Array.from(svg.querySelectorAll('circle'));
    total = outline!.getTotalLength();
    stage.say(`${shape.name}: ${Math.round(total)} px long`);
  };

  stage.loop((t) => {
    const n = Math.floor(t / 4);
    if (n !== current) build((current = n));
    circles.forEach((circle, i) => {
      const p = outline!.getPointAtLength(((i / dots + t * 0.12) % 1) * total);
      cm.attr(circle, 'cx', p.x);
      cm.attr(circle, 'cy', p.y);
    });
  });

  return stage.dispose;
};

export default mount;
