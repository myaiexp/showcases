// color on the container is the ink colour: the engine reads it, and again whenever it changes
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS = ['#f2ead7', '#ff6b6b', '#4dd0e1', '#ffd54f', '#b388ff'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The picker sets container.style.color; the engine is never told.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '48px' : '100px';
  stage.own(new TegakiEngine(container, { text: 'Ink colour', font: caveat, time: { mode: 'uncontrolled', loop: true } }));

  const setColor = (hex: string): void => {
    container.style.color = hex;
    stage.say(`container.style.color = '${hex}'`);
  };
  stage.color('color', { value: COLORS[0]!, onInput: setColor });
  setColor(COLORS[0]!);

  // A card has no picker: it cycles the colours itself.
  if (stage.preview) stage.every(1400, (i) => setColor(COLORS[(i + 1) % COLORS.length]!));
  return stage.dispose;
};

export default mount;
