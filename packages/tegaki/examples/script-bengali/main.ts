// Bengali through the shaper against shaper: false
import { TegakiEngine } from 'tegaki/core';
import atma from 'tegaki/fonts/atma';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PHRASES = ['হ্যালো বিশ্ব', 'বাংলা হাতের লেখা'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '36px' : '72px';
  const make = (label: string, shaper: boolean): TegakiEngine => {
    const container = stage.pane({ label });
    container.style.fontSize = fontSize;
    return stage.own(
      new TegakiEngine(container, { text: PHRASES[0], font: atma, shaper, time: { mode: 'uncontrolled', loop: true } }),
    );
  };
  const engines = [make('shaper: true (default)', true), make('shaper: false', false)];

  const use = (i: number): void => {
    for (const e of engines) {
      e.update({ text: PHRASES[i] });
      e.restart();
    }
  };
  const picker = stage.select('phrase', { options: PHRASES.map((p, i) => ({ value: i, label: p })), value: 0, onChange: use });
  stage.every(5500, (i) => {
    picker?.set((i + 1) % PHRASES.length);
    use((i + 1) % PHRASES.length);
  });
  stage.say('Atma: conjuncts and vowel signs shaped, or one glyph per character');
  return stage.dispose;
};

export default mount;
