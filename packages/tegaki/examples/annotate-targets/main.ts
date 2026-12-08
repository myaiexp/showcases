// annotatePlugin target ('text', 'lines', 'words') and pick: which groups of strokes get a mark
import { annotatePlugin, type StrokeGroupBy, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'pick counts from 1 within the target; 0 marks all of them. Underline runs along a line, so target "text" marks each line.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '38px' : '76px';

  const note = { mark: 'circle' as const, target: 'words' as StrokeGroupBy, pick: 2 };
  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'circle the second\nword of this',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: [annotatePlugin(note)],
    }),
  );
  const apply = (): void => {
    engine.update({ plugins: [annotatePlugin({ ...note })] });
    engine.restart();
    stage.say(`annotatePlugin({ mark: 'circle', target: '${note.target}', pick: ${note.pick} })`);
  };
  apply();

  stage.select<StrokeGroupBy>('target', {
    options: [
      { value: 'words', label: 'words' },
      { value: 'lines', label: 'lines' },
      { value: 'text', label: 'text' },
    ],
    onChange: (v) => ((note.target = v), apply()),
  });
  stage.slider('pick', { min: 0, max: 6, step: 1, value: note.pick, onInput: (v) => ((note.pick = v), apply()) });
  // Cards: step through picks.
  if (stage.preview) stage.every(3400, (i) => ((note.pick = (i + 1) % 5), apply()));

  return stage.dispose;
};

export default mount;
