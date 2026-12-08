// engine.update({ font }) changes a live engine's font bundle and the text is written again
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import italianno from 'tegaki/fonts/italianno';
import parisienne from 'tegaki/fonts/parisienne';
import tangerine from 'tegaki/fonts/tangerine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const FONTS = [
  { label: 'caveat', bundle: caveat },
  { label: 'italianno', bundle: italianno },
  { label: 'parisienne', bundle: parisienne },
  { label: 'tangerine', bundle: tangerine },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The select calls engine.update({ font }); the text and the engine stay.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '48px' : '96px';

  const engine = stage.own(
    new TegakiEngine(container, { text: 'Same words', font: caveat, time: { mode: 'uncontrolled', loop: true } }),
  );

  const use = (i: number): void => {
    engine.update({ font: FONTS[i]!.bundle });
    engine.restart();
    stage.say(`engine.update({ font: ${FONTS[i]!.label} })`);
  };
  const picker = stage.select('font', {
    options: FONTS.map((f, i) => ({ value: i, label: f.label })),
    value: 0,
    onChange: use,
  });
  use(0);

  stage.every(3500, (i) => {
    picker?.set((i + 1) % FONTS.length);
    use((i + 1) % FONTS.length);
  });
  return stage.dispose;
};

export default mount;
