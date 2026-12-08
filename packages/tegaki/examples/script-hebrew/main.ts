// Hebrew with direction: 'rtl': the lines begin at the right edge and run leftwards
import { TegakiEngine } from 'tegaki/core';
import suezOne from 'tegaki/fonts/suez-one';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PHRASES = ['ברוכים הבאים לכתב יד', 'שלום עולם', 'כתב יד חי'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The overlay shows the real text under the strokes: both run right to left.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '36px' : '84px';
  const engine = stage.own(
    new TegakiEngine(container, {
      text: PHRASES[0],
      font: suezOne,
      direction: 'rtl',
      time: { mode: 'uncontrolled', loop: true },
    }),
  );

  const use = (i: number): void => {
    engine.update({ text: PHRASES[i] });
    engine.restart();
  };
  const picker = stage.select('phrase', { options: PHRASES.map((p, i) => ({ value: i, label: p })), value: 0, onChange: use });
  stage.toggle('showOverlay', { checked: false, onChange: (on) => engine.update({ showOverlay: on }) });
  stage.every(4500, (i) => {
    picker?.set((i + 1) % PHRASES.length);
    use((i + 1) % PHRASES.length);
  });
  stage.say("Suez One with direction: 'rtl'");
  return stage.dispose;
};

export default mount;
