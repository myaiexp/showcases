// paintStroke: the engine's own painter, used on a second canvas with frameAt strokes
import { paintStroke, type StrokePath, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left is the engine’s canvas. Right is a canvas we own, repainting the same frame with two paintStroke calls per stroke.' });
  const [ink, copy] = [stage.pane({ label: 'engine' }), stage.pane({ label: 'paintStroke' })];
  ink.style.fontSize = copy.style.fontSize = stage.preview ? '34px' : '70px';

  const engine = stage.own(new TegakiEngine(ink, { text: 'paint', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 } }));
  const canvas = document.createElement('canvas');
  canvas.style.display = 'block';
  copy.append(canvas);
  const g = canvas.getContext('2d')!;

  // A path is the same object until the layout changes, so widen each one once.
  const wide = new WeakMap<StrokePath, StrokePath>();
  stage.frame(() => {
    const [w, h] = [engine.element.offsetWidth, engine.element.offsetHeight];
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
    g.clearRect(0, 0, w, h);
    const gradient = g.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, '#ffd24d');
    gradient.addColorStop(1, '#ff4d8d');
    for (const stroke of engine.frameAt().strokes) {
      if (!wide.has(stroke.path)) wide.set(stroke.path, stroke.path.map((p) => ({ ...p, width: p.width * 2.8 })));
      // The same stroke frame, painted twice with other paths and styles.
      paintStroke({ ctx: g, stroke: { ...stroke, path: wide.get(stroke.path)! }, style: 'rgba(255, 77, 141, 0.25)', lineCap: caveat.lineCap });
      paintStroke({ ctx: g, stroke, style: gradient, lineCap: caveat.lineCap });
    }
  });

  stage.say('paintStroke({ ctx, stroke, style, lineCap })');
  return stage.dispose;
};

export default mount;
