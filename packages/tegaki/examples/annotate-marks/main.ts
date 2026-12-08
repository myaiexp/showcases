// annotatePlugin mark: underline, double, highlight, strike, circle, box and cross
import { type AnnotateMark, annotatePlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const MARKS: AnnotateMark[] = ['underline', 'double', 'highlight', 'strike', 'circle', 'box', 'cross'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The timeline grows to make time for the marks, so each loop writes the text first and the pen marks it afterwards.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '48px' : '100px';

  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'Important',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: [annotatePlugin({ mark: 'underline' })],
    }),
  );
  const use = (mark: AnnotateMark): void => {
    engine.update({ plugins: [annotatePlugin({ mark })] });
    engine.restart();
    stage.say(`annotatePlugin({ mark: '${mark}' })`);
  };
  use('underline');

  const picker = stage.select<AnnotateMark>('mark', { options: MARKS.map((m) => ({ value: m, label: m })), onChange: use });
  // Cards: next mark every loop.
  if (stage.preview) stage.every(3600, (i) => use(MARKS[(i + 1) % MARKS.length]!));
  void picker;

  return stage.dispose;
};

export default mount;
