// speed is the base pace and catchUp the extra hurry: retune both while a stream plays
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const REPLY = 'Higher speed writes faster all the time, and catch up only adds to it while there is text waiting that the pen has not reached.';
const PRESETS = [
  { speed: 1, catchUp: 0 },
  { speed: 4, catchUp: 0.5 },
  { speed: 2, catchUp: 2 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Typical range from the docs: catchUp 0.2 to 2; 0 turns it off.' });
  const container = stage.pane({ align: 'start' });
  container.style.fontSize = stage.preview ? '24px' : '44px';

  let speed: number = PRESETS[1]!.speed;
  let catchUp: number = PRESETS[1]!.catchUp;
  const engine = stage.own(
    new TegakiEngine(container, { text: '', font: caveat, time: { mode: 'uncontrolled', speed, catchUp } }),
  );
  const apply = (): void => {
    engine.update({ time: { mode: 'uncontrolled', speed, catchUp } });
    stage.say(`time: { mode: 'uncontrolled', speed: ${speed}, catchUp: ${catchUp} }`);
  };
  stage.slider('speed', {
    min: 0.5,
    max: 8,
    step: 0.5,
    value: speed,
    onInput: (v) => {
      speed = v;
      apply();
    },
  });
  stage.slider('catchUp', {
    min: 0,
    max: 2,
    step: 0.1,
    value: catchUp,
    onInput: (v) => {
      catchUp = v;
      apply();
    },
  });
  stage.every(200, () => stage.info(`seconds behind the stream: ${Math.max(0, engine.duration - engine.currentTime).toFixed(1)}s`));

  const words = REPLY.split(' ');
  stage.play(async () => {
    for (let round = 0; ; round++) {
      // A card has no sliders: it walks through three settings instead.
      if (stage.preview) {
        const p = PRESETS[round % PRESETS.length]!;
        speed = p.speed;
        catchUp = p.catchUp;
        apply();
      }
      engine.update({ text: '' });
      engine.restart();
      for (let i = 0; i < words.length; i += 3) {
        engine.update({ text: words.slice(0, i + 3).join(' ') });
        await stage.wait(500);
      }
      await stage.wait(stage.preview ? 5000 : 8000);
    }
  });
  return stage.dispose;
};

export default mount;
