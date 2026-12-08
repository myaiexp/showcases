// Nanum Pen Script writes Hangul syllables from its generated set
import { TegakiEngine } from 'tegaki/core';
import nanum from 'tegaki/fonts/nanum-pen-script';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PHRASES = ['손글씨 애니메이션', '한글 손글씨', '사랑해요'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '40px' : '88px';
  const engine = stage.own(
    new TegakiEngine(container, { text: PHRASES[0], font: nanum, time: { mode: 'uncontrolled', loop: true } }),
  );

  const use = (i: number): void => {
    engine.update({ text: PHRASES[i] });
    engine.restart();
  };
  const picker = stage.select('phrase', { options: PHRASES.map((p, i) => ({ value: i, label: p })), value: 0, onChange: use });
  stage.every(4500, (i) => {
    picker?.set((i + 1) % PHRASES.length);
    use((i + 1) % PHRASES.length);
  });
  stage.say('Nanum Pen Script: Hangul syllables');
  return stage.dispose;
};

export default mount;
