// engine.update({ text }) swaps the text of a live engine, then restart() writes it again
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PHRASES = ['Hello', 'Handwriting', 'one stroke at a time', 'same engine, new text'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type in the box, or wait: the engine itself is never rebuilt.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '40px' : '80px';

  const engine = stage.own(
    new TegakiEngine(container, {
      text: PHRASES[0],
      font: caveat,
      time: { mode: 'uncontrolled', loop: true },
      onChangeTimeline: (timeline) => stage.info(`timeline.totalDuration ${timeline.totalDuration.toFixed(2)}s`),
    }),
  );

  const show = (text: string): void => {
    engine.update({ text });
    engine.restart();
    stage.say(`engine.update({ text: ${JSON.stringify(text)} })`);
  };
  const field = stage.text('text', { value: PHRASES[0]!, size: 28, onChange: show });
  stage.say(`engine.update({ text: ${JSON.stringify(PHRASES[0])} })`);

  stage.every(4000, (i) => {
    const text = PHRASES[(i + 1) % PHRASES.length]!;
    field?.set(text);
    show(text);
  });
  return stage.dispose;
};

export default mount;
