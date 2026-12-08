// An onFrame plugin: compare this frame with the previous one to spot each stroke that starts
import { type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A render can repeat a time (resize) or jump (a loop), so the plugin looks at the previous frame instead of counting calls.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '48px' : '100px';

  // The badge lives in the stage's scene, so the stage removes it.
  const badge = stage.own(document.createElement('div'));
  badge.style.cssText =
    'position:absolute;right:10px;top:10px;z-index:40;padding:3px 10px;border-radius:6px;font:13px ui-monospace,monospace;color:#f4f1e8;background:#2a3140';
  stage.root.append(badge);
  let started = 0;
  badge.textContent = 'strokes started: 0';

  const ticker: TegakiPlugin = {
    name: 'stroke-ticker',
    onFrame(frame, prev) {
      for (const s of frame.active) {
        const before = prev?.strokes.find((p) => p.id === s.id);
        if (before && before.state !== 'pending') continue;
        started++;
        badge.textContent = `strokes started: ${started}  (“${s.entry.char}” #${s.strokeIndex + 1})`;
        // A one-shot Web Animation: it needs no stylesheet and ends by itself.
        badge.animate(
          [{ background: '#ffd24d', color: '#222', transform: 'scale(1.12)' }, { background: '#2a3140', color: '#f4f1e8', transform: 'scale(1)' }],
          { duration: 280, easing: 'ease-out' },
        );
      }
    },
  };

  stage.own(new TegakiEngine(box, { text: 'tick', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 }, plugins: [ticker] }));

  stage.say('onFrame(frame, prev): a stroke is new if prev had it pending');
  return stage.dispose;
};

export default mount;
