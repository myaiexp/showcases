// Arabic through the shaper (joined) against shaper: false (isolated letters)
import { TegakiEngine } from 'tegaki/core';
import amiri from 'tegaki/fonts/amiri';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PHRASES = ['مرحبا بالعالم', 'السلام عليكم', 'كتابة اليد'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '38px' : '76px';
  const make = (label: string, shaper: boolean): TegakiEngine => {
    const container = stage.pane({ label });
    container.style.fontSize = fontSize;
    return stage.own(
      new TegakiEngine(container, { text: PHRASES[0], font: amiri, shaper, time: { mode: 'uncontrolled', loop: true } }),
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
  stage.every(4500, (i) => {
    picker?.set((i + 1) % PHRASES.length);
    use((i + 1) % PHRASES.length);
  });
  stage.say('Amiri: positional forms from the shaper, isolated letters without it');
  return stage.dispose;
};

export default mount;
