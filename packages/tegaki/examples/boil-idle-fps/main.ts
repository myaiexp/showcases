// boilPlugin idle, fps and drawings: how long the line keeps boiling and how choppy it is
import { boilPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hold the text finished (loop is off here) and compare idle on and off: only idle keeps the line moving.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '110px';

  const boil = { idle: true, fps: 8, drawings: 3, amount: 0.02 };
  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'Still alive',
      font: caveat,
      // No loop: the text writes once and then stands. Idle is what keeps it boiling.
      time: { mode: 'uncontrolled', speed: 1.5 },
      plugins: [boilPlugin(boil)],
    }),
  );
  const apply = (): void => engine.update({ plugins: [boilPlugin({ ...boil })] });

  stage.toggle('idle', { checked: boil.idle, onChange: (v) => ((boil.idle = v), apply()) });
  stage.slider('fps', { min: 2, max: 24, step: 1, value: boil.fps, onInput: (v) => ((boil.fps = v), apply()) });
  stage.slider('drawings', { min: 2, max: 8, step: 1, value: boil.drawings, onInput: (v) => ((boil.drawings = v), apply()) });
  stage.button('Write again', { onClick: () => engine.restart() });

  stage.say('boilPlugin({ idle: true, fps: 8 })');
  return stage.dispose;
};

export default mount;
