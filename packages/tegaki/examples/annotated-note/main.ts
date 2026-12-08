// A to-do note marked up as it is written: four annotatePlugins, each marking one line or word
import { annotatePlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'when: “each” draws a mark as soon as what it marks is written, and holds the writing back meanwhile.' });
  const container = stage.pane({ paper: true });
  container.style.fontSize = stage.preview ? '23px' : '44px';
  container.style.lineHeight = '1.3';

  // Words are counted across the whole text: Groceries(1) milk,(2) eggs,(3) bread(4) call(5)…
  const each = { when: 'each', roughness: 0.6 } as const;
  stage.own(
    new TegakiEngine(container, {
      text: 'Groceries\nmilk, eggs, bread\ncall the bank\nwater the plants',
      font: caveat,
      time: { mode: 'uncontrolled', speed: 1.4, loop: true, loopGap: 2.5 },
      plugins: [
        annotatePlugin({ ...each, mark: 'double', target: 'lines', pick: 1, color: '#1f2a44' }),
        annotatePlugin({ ...each, mark: 'highlight', target: 'words', pick: 3, color: '#ffd400' }),
        annotatePlugin({ ...each, mark: 'strike', target: 'lines', pick: 3, color: '#c43c3c' }),
        annotatePlugin({ ...each, mark: 'circle', target: 'words', pick: 10, color: '#2f855a' }),
      ],
    }),
  );

  stage.say('annotatePlugin × 4: double, highlight, strike, circle');
  return stage.dispose;
};

export default mount;
