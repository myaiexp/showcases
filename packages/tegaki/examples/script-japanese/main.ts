// Klee One writes kana and the grade 1-2 kanji it has strokes for
import { TegakiEngine } from 'tegaki/core';
import kleeOne from 'tegaki/fonts/klee-one';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PHRASES = ['ひらがなとカタカナ', '山と川、日と月、花と空', '今日は天気がいいですね'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Kanji are drawn stroke by stroke in their stroke order.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '34px' : '76px';
  const engine = stage.own(
    new TegakiEngine(container, { text: PHRASES[0], font: kleeOne, time: { mode: 'uncontrolled', loop: true } }),
  );

  const use = (i: number): void => {
    engine.update({ text: PHRASES[i] });
    engine.restart();
  };
  const picker = stage.select('phrase', { options: PHRASES.map((p, i) => ({ value: i, label: p })), value: 0, onChange: use });
  stage.every(5000, (i) => {
    picker?.set((i + 1) % PHRASES.length);
    use((i + 1) % PHRASES.length);
  });
  stage.say('Klee One: kana and grade 1-2 kanji');
  return stage.dispose;
};

export default mount;
