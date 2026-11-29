// cm.filter: the same data drawn whole and through a moving predicate
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

interface Dot {
  x: number;
  y: number;
  hue: number;
  phase: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const dots: Dot[] = Array.from({ length: stage.preview ? 80 : 180 }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    hue: (i * 7) % 360,
    phase: Math.random() * 6.28,
  }));

  stage.loop((t) => {
    const center = ((t * 0.18) % 1.4 - 0.2) * width;
    const half = width * 0.1;
    const wob = (d: Dot): number => Math.sin(t + d.phase) * 6;
    root.append(cm.clear, { fill: INK });
    const all = root.data(dots);
    all.append(cm.circle, { x: (d) => d.x + wob(d), y: (d) => d.y, r: 2.5, fill: '#3a4352' });
    root.append(cm.rect, { x: center - half, y: 0, width: half * 2, height, fill: '#ffffff', fillOpacity: 0.05 });
    const kept = all.process(cm.filter, (d) => Math.abs(d.x - center) < half);
    kept.append(cm.circle, { x: (d) => d.x + wob(d), y: (d) => d.y, r: 5, fill: (d) => `hsl(${d.hue}, 85%, 66%)` });
    root.render();
    stage.say(`filter kept ${dots.filter((d) => Math.abs(d.x - center) < half).length} of ${dots.length}`);
  });

  return stage.dispose;
};

export default mount;
