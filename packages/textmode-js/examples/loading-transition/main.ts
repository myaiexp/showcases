// Loading screen transition: loadingScreen.transition and transitionDuration set how the overlay leaves
import { textmode, type Textmodifier } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Options are read when the sketch is created, so Replay builds a fresh sketch with the current settings.' });
  let transition: 'fade' | 'none' = 'fade';
  let duration = 1200;
  let current: Textmodifier | undefined;

  const boot = (): void => {
    current?.destroy();
    current?.canvas.remove();
    const t = stage.own(
      textmode.create({
        ...stage.size,
        fontSize: stage.fontSize(stage.preview ? 8 : 14),
        loadingScreen: { transition, transitionDuration: duration },
      }),
    );
    current = t;
    // Hold the loading screen for a moment so the transition can be seen.
    t.setup(() => stage.wait(1200));
    t.draw(() => {
      t.background(20, 12, 40);
      t.char('@');
      t.charColor(255, 150 + 100 * Math.sin(t.secs * 3), 200);
      t.ellipse(t.grid!.rows * 0.8 + 3 * Math.sin(t.secs * 2), t.grid!.rows * 0.6);
    });
    if (!stage.preview) stage.say(`transition: '${transition}', transitionDuration: ${duration}`);
  };
  boot();

  stage.select<'fade' | 'none'>('transition', {
    options: [{ value: 'fade', label: 'fade' }, { value: 'none', label: 'none' }],
    value: transition,
    onChange: (v) => ((transition = v), boot()),
  });
  stage.slider('transitionDuration (ms)', { min: 0, max: 3000, step: 100, value: duration, onInput: (v) => (duration = v) });
  stage.button('Replay', { onClick: boot });
  // Cards replay the load now and then, alternating the transition.
  if (stage.preview) {
    stage.every(4500, (i) => {
      transition = i % 2 ? 'none' : 'fade';
      boot();
    });
  }

  return stage.dispose;
};

export default mount;
