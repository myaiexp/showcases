// Devanagari through the shaper against shaper: false: conjuncts, matras and the headline
import { TegakiEngine } from 'tegaki/core';
import tillana from 'tegaki/fonts/tillana';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PHRASES = ['विद्यालय में हस्तलेख', 'नमस्ते दुनिया', 'हस्तलेख'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '34px' : '68px';
  const make = (label: string, shaper: boolean): TegakiEngine => {
    const container = stage.pane({ label });
    container.style.fontSize = fontSize;
    return stage.own(
      new TegakiEngine(container, { text: PHRASES[0], font: tillana, shaper, time: { mode: 'uncontrolled', loop: true } }),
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
  stage.say('Tillana: conjunct glyphs from the shaper, one glyph per letter without it');
  return stage.dispose;
};

export default mount;
