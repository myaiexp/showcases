// the registered harfbuzz shaper against shaper: false on one engine, same text and font
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SAMPLES = [
  { label: 'ligatures', text: 'office waffle fluffy' },
  { label: 'more ligatures', text: 'difficult stuffing' },
  { label: 'alternates', text: 'tt ll ee mm oo' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Shaping is registered once for the whole page; only the lower engine opts out.' });
  const fontSize = stage.preview ? '34px' : '68px';
  const make = (label: string, shaper: boolean): TegakiEngine => {
    const container = stage.pane({ label });
    container.style.fontSize = fontSize;
    return stage.own(
      new TegakiEngine(container, { text: SAMPLES[0]!.text, font: caveat, shaper, time: { mode: 'uncontrolled', loop: true } }),
    );
  };
  const shaped = make('shaper: true (default)', true);
  const plain = make('shaper: false', false);

  const use = (i: number): void => {
    for (const e of [shaped, plain]) {
      e.update({ text: SAMPLES[i]!.text });
      e.restart();
    }
    stage.say(`${SAMPLES[i]!.label}: the same text through both paths`);
  };
  const picker = stage.select('sample', { options: SAMPLES.map((s, i) => ({ value: i, label: s.label })), value: 0, onChange: use });
  use(0);
  stage.every(300, () => {
    stage.info(`timeline entries: shaped ${shaped.timeline.entries.length}, shaper false ${plain.timeline.entries.length}`);
  });
  stage.every(4500, (i) => {
    picker?.set((i + 1) % SAMPLES.length);
    use((i + 1) % SAMPLES.length);
  });
  return stage.dispose;
};

export default mount;
