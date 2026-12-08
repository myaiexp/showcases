// a simulated stream: engine.update({ text }) with the accumulated text, in uncontrolled time with catchUp
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const REPLY = 'Tegaki writes each new word as it arrives, and when the stream runs ahead of the pen it speeds up to catch up.';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No network here: a timer plays the part of the API, a few words at a time.' });
  const container = stage.pane({ align: 'start' });
  container.style.fontSize = stage.preview ? '24px' : '46px';

  const engine = stage.own(
    new TegakiEngine(container, { text: '', font: caveat, time: { mode: 'uncontrolled', speed: 4, catchUp: 0.5 } }),
  );

  let gap = 450;
  stage.slider('ms between chunks', { min: 150, max: 1200, step: 50, value: gap, onInput: (ms) => (gap = ms) });
  let received = '';
  stage.every(200, () => {
    const pct = engine.duration > 0 ? Math.round((100 * engine.currentTime) / engine.duration) : 0;
    stage.info(`received ${received.length} of ${REPLY.length} characters, pen at ${pct}% of what has arrived`);
  });

  const words = REPLY.split(' ');
  const stream = async (): Promise<void> => {
    received = '';
    engine.update({ text: '' });
    engine.restart();
    for (let i = 0; i < words.length; i += 3) {
      received = words.slice(0, i + 3).join(' ');
      engine.update({ text: received });
      stage.say(`engine.update({ text: <${received.length} characters> })`);
      await stage.wait(gap);
    }
    stage.say('stream finished: the pen writes out what is left');
  };
  stage.button('replay stream', { onClick: () => stage.play(stream) });
  stage.play(async () => {
    for (;;) {
      await stream();
      await stage.wait(6000);
    }
  });
  return stage.dispose;
};

export default mount;
