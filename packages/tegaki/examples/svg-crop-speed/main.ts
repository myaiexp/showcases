// engine.toSVG crop (viewBox to the ink or the whole box), speed and loopHold, side by side
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: ctx.preview ? 'column' : 'row', hint: 'Dashed lines mark each file’s own box. Speed and hold change both files; hold only matters while the file loops.' });
  const live = stage.pane({ label: 'canvas' });
  live.style.fontSize = stage.preview ? '28px' : '44px';
  const engine = stage.own(new TegakiEngine(live, { text: 'Crop me', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 1 } }));

  const opts = { speed: 1, loopHold: 1.5 };
  const urls: Record<string, string> = {};
  const imgs = [true, false].map((crop) => {
    const holder = stage.pane({ label: `crop: ${crop}` });
    holder.style.cssText += ';height:100%;display:flex;align-items:center;justify-content:center;padding:6px';
    const img = document.createElement('img');
    img.style.cssText = 'max-width:100%;max-height:100%;outline:1px dashed rgba(255,255,255,0.4)';
    holder.append(img);
    return { crop, img };
  });

  function refresh(): void {
    for (const { crop, img } of imgs) {
      const next = URL.createObjectURL(new Blob([engine.toSVG({ loop: true, crop, ...opts })], { type: 'image/svg+xml' }));
      img.src = next;
      if (urls[String(crop)]) URL.revokeObjectURL(urls[String(crop)]!);
      urls[String(crop)] = next;
    }
    if (!stage.preview) stage.say(`toSVG({ loop: true, crop, speed: ${opts.speed}, loopHold: ${opts.loopHold} })`);
  }
  stage.onDispose(() => Object.values(urls).forEach((u) => URL.revokeObjectURL(u)));

  stage.after(400, refresh);
  stage.after(1200, refresh);
  stage.slider('speed', { min: 0.5, max: 3, step: 0.1, value: opts.speed, onInput: (v) => ((opts.speed = v), refresh()) });
  stage.slider('loopHold (s)', { min: 0, max: 4, step: 0.25, value: opts.loopHold, onInput: (v) => ((opts.loopHold = v), refresh()) });

  return stage.dispose;
};

export default mount;
