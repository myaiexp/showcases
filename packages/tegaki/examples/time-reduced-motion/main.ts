// reducedMotion: 'always' draws the text finished instead of writing it, and onComplete still fires
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: "'user' obeys prefers-reduced-motion in your OS; the lower pane can try it." });
  const fontSize = stage.preview ? '36px' : '72px';
  const done = { never: 0, always: 0 };
  const report = (): void => {
    stage.info(`onComplete calls: never ${done.never}, lower pane ${done.always}`);
    if (stage.preview) stage.say(`onComplete: never ${done.never}, always ${done.always}`);
  };
  const make = (mode: 'never' | 'always', key: 'never' | 'always'): TegakiEngine => {
    const container = stage.pane({ label: `reducedMotion: '${mode}'` });
    container.style.fontSize = fontSize;
    return stage.own(
      new TegakiEngine(container, {
        text: 'Hold still',
        font: caveat,
        time: { mode: 'uncontrolled', loop: true, loopGap: 0.5 },
        reducedMotion: mode,
        onComplete: () => {
          done[key]++;
          report();
        },
      }),
    );
  };
  make('never', 'never');
  const lower = make('always', 'always');

  stage.select('lower pane', {
    options: (['always', 'never', 'user'] as const).map((v) => ({ value: v, label: v })),
    value: 'always' as 'always' | 'never' | 'user',
    onChange: (mode) => lower.update({ reducedMotion: mode }),
  });
  report();
  return stage.dispose;
};

export default mount;
