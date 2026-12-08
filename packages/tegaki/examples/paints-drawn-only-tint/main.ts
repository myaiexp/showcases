// paintsDrawnOnly(createPlugin(...)): the engine stops calling paint for strokes the pen has not reached
import { createPlugin, paintsDrawnOnly, type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Freeze the writing part-way: the plain tint is asked to paint every stroke, the wrapped one only those already drawn.' });
  // paint() calls in the last frame, per plugin. onFrame runs after each frame and closes the tally.
  const calls = { plain: 0, wrapped: 0 };
  const last = { plain: 0, wrapped: 0 };
  const tally = (key: keyof typeof calls): Pick<TegakiPlugin, 'onFrame'> => ({
    onFrame: () => {
      last[key] = calls[key];
      calls[key] = 0;
    },
  });

  const tint = paintsDrawnOnly(
    createPlugin({
      name: 'paints-drawn-only-tint',
      params: { color: { type: 'color', default: '#ff9f43' } },
      setup: ({ color }) => ({
        ...tally('wrapped'),
        paint(s, next) {
          calls.wrapped++;
          next({ ...s, style: color });
        },
      }),
    }),
  );
  const plainTint: TegakiPlugin = {
    name: 'plain-tint',
    ...tally('plain'),
    paint(s, next) {
      calls.plain++;
      next({ ...s, style: '#ff9f43' });
    },
  };

  const rows = [
    { label: 'plain paint plugin', plugins: [plainTint] },
    { label: 'paintsDrawnOnly(tint)', plugins: [tint()] },
  ];
  const engines = rows.map(({ label, plugins }) => {
    const box = stage.pane({ label });
    box.style.fontSize = stage.preview ? '40px' : '80px';
    return stage.own(new TegakiEngine(box, { text: 'tinted ink', font: caveat, time: 0, plugins }));
  });
  const seek = (t: number): void => engines.forEach((e) => e.update({ time: t }));

  const end = (): number => engines[0]!.duration;
  const slider = stage.slider('time', { min: 0, max: 1, step: 0.01, value: 0.5, format: (v) => `${Math.round(v * 100)}%`, onInput: (v) => seek(v * end()) });
  const show = (): void => {
    stage.info(`paint() calls in the last frame\n  plain tint:          ${last.plain}\n  paintsDrawnOnly:     ${last.wrapped}`);
  };
  stage.every(250, show);
  stage.frame((t) => seek(stage.preview ? end() * (0.5 - 0.5 * Math.cos(t / 1400)) : (slider ? Number(slider.input.value) * end() : 0)));

  stage.say('paintsDrawnOnly(tint) skips pending strokes');
  return stage.dispose;
};

export default mount;
