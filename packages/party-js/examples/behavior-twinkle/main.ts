// twinkle({ glints, length, size, brightness }): short glints that grow and flash towards white
import { createEffect, emitFrom, randomOrientation, twinkle } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'The defaults are glints 1.5, length 0.22, size 0.25, brightness 0.6.' });
  const o = { glints: 1.5, length: 0.22, size: 0.25, brightness: 0.6 };
  let current: ReturnType<typeof createEffect> | undefined;

  const start = (): void => {
    current?.stop();
    stage.say(`twinkle(${JSON.stringify(o)})`);
    current = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { rate: 30, loops: Infinity },
        particleInit: {
          position: emitFrom({ type: 'rect', width: stage.width * 0.85, height: stage.height * 0.75 }),
          orientation: randomOrientation({ x: 0, y: 0, z: 1 }),
          size: stage.preview ? 12 : 16,
          color: '#5b6b99', // dull, so the flash towards white stands out
          shape: { type: 'star', points: 4, innerRadius: 0.3 },
          lifetime: 4,
        },
        behaviors: [twinkle(o)],
        lighting: null,
      }),
    );
  };
  let n = 0;
  stage.demo(5000, () => {
    if (stage.preview) Object.assign(o, [{ glints: 1.5, size: 0.25 }, { glints: 4, size: 1.2 }][n++ % 2]);
    start();
  });
  slider(stage, 'glints', 0, 6, 0.5, o.glints, (v) => ((o.glints = v), start()), (v) => `${v}/s`);
  slider(stage, 'length', 0.05, 1, 0.05, o.length, (v) => ((o.length = v), start()), (v) => `${v.toFixed(2)} s`);
  slider(stage, 'size', 0, 2, 0.05, o.size, (v) => ((o.size = v), start()), (v) => `+${Math.round(v * 100)}%`);
  slider(stage, 'brightness', 0, 1, 0.05, o.brightness, (v) => ((o.brightness = v), start()), (v) => v.toFixed(2));
  return stage.dispose;
};

export default mount;
