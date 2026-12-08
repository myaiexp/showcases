// steps with paintOnly and idle: a flicker pattern drawn from seededRandom(seed, step), never repeating its geometry work
import { glowPlugin, seededRandom, type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const NEON = '#ff4fa3';

const flicker = (paintOnly: boolean, idle: boolean): TegakiPlugin => ({
  name: 'neon-flicker',
  steps: { count: 240, fps: 20, idle, paintOnly },
  // Geometry too, so paintOnly matters: with it this runs once, not 240 times.
  geometry: (path) => path.map((p) => ({ ...p, width: p.width * 1.25 })),
  paint: (s, next) => next({ ...s, style: seededRandom(s.stroke.seed, s.step)() < 0.12 ? '#6b2147' : NEON }),
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The same step and seed always give the same dimming, so a video of it would match. Toggle idle to stop the flicker once the text is written.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '60px' : '130px';

  const o = { paintOnly: true, idle: true };
  const list = (): TegakiPlugin[] => [flicker(o.paintOnly, o.idle), glowPlugin({ radius: 0.12, color: NEON })];
  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'OPEN',
      font: caveat,
      // No loop: the text is written once, then idle keeps the flicker going.
      time: { mode: 'uncontrolled', speed: 1.4 },
      plugins: list(),
    }),
  );
  const apply = (): void => engine.update({ plugins: list() });

  stage.toggle('idle', { checked: o.idle, onChange: (v) => ((o.idle = v), apply()) });
  stage.toggle('paintOnly', { checked: o.paintOnly, onChange: (v) => ((o.paintOnly = v), apply()) });
  stage.button('Write again', { onClick: () => engine.restart() });

  stage.say('steps: { count: 240, fps: 20, idle: true, paintOnly: true }');
  return stage.dispose;
};

export default mount;
