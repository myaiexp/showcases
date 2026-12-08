// line-height: normal follows each font's own spacing; a fixed ratio does not
import { TegakiEngine } from 'tegaki/core';
import amiri from 'tegaki/fonts/amiri';
import tangerine from 'tegaki/fonts/tangerine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const FONTS = [
  { label: 'Tangerine (1em lines)', bundle: tangerine, text: 'Lines of handwriting wrap and stack' },
  { label: 'Amiri (1.76em lines)', bundle: amiri, text: 'السلام عليكم ورحمة الله وبركاته' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Same text, same width: only line-height differs between the two panes.' });
  const fontSize = stage.preview ? '26px' : '52px';
  const engines: TegakiEngine[] = [];
  const panes: HTMLElement[] = [];
  for (const lineHeight of ['normal', '1.5']) {
    const container = stage.pane({ label: `line-height: ${lineHeight}`, align: 'start' });
    container.style.fontSize = fontSize;
    container.style.lineHeight = lineHeight;
    panes.push(container);
    engines.push(
      stage.own(new TegakiEngine(container, { text: FONTS[0]!.text, font: tangerine, time: { mode: 'uncontrolled', loop: true } })),
    );
  }

  const use = (i: number): void => {
    const { bundle, text, label } = FONTS[i]!;
    for (const engine of engines) engine.update({ font: bundle, text });
    stage.say(`${label}: normal against 1.5`);
  };
  const picker = stage.select('font', { options: FONTS.map((f, i) => ({ value: i, label: f.label })), value: 0, onChange: use });
  use(0);
  stage.every(250, () => stage.info(`block height: normal ${panes[0]!.offsetHeight}px, 1.5 ${panes[1]!.offsetHeight}px`));
  stage.every(5000, (i) => {
    picker?.set((i + 1) % FONTS.length);
    use((i + 1) % FONTS.length);
  });
  return stage.dispose;
};

export default mount;
