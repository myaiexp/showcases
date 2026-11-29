// pathPolygon: a closed path through [x, y] points, here a star with n tips
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const holder = stage.show(document.createElement('div'));
  holder.style.cssText = `width:${width}px;height:${height}px`;

  // In the full view the sliders drive the star; in cards time does.
  let tips = 5;
  let inner = 0.45;
  const tipsInput = slider(stage, 'tips', 3, 12, 1, tips, (v) => (tips = v));
  const innerInput = slider(stage, 'inner radius', 0.1, 0.95, 0.05, inner, (v) => (inner = v), (v) => v.toFixed(2));
  const R = Math.min(width, height) * 0.44;

  stage.loop((t) => {
    if (!tipsInput || !innerInput) {
      tips = 3 + Math.floor((t / 1.6) % 9);
      inner = 0.5 + 0.35 * Math.sin(t * 1.3);
    }
    const points: [number, number][] = Array.from({ length: tips * 2 }, (_, i) => {
      const a = (i / (tips * 2)) * Math.PI * 2 - Math.PI / 2 + t * 0.3;
      const r = i % 2 ? R * inner : R;
      return [width / 2 + Math.cos(a) * r, height / 2 + Math.sin(a) * r];
    });
    stage.say(`${points.length} points → pathPolygon`);
    holder.replaceChildren(cm.svg`<svg ${{ width, height }}>
      <path ${{ d: cm.pathPolygon(points), fill: '#3a1d5c', stroke: '#ffd166', stroke_width: 3, stroke_linejoin: 'round' }}/>
    </svg>`);
  }, stage.preview ? 20 : 40);

  return stage.dispose;
};

export default mount;
