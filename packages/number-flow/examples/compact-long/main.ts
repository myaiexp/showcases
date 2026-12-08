// Compact long: notation 'compact' with compactDisplay 'long' spells out thousand, million, billion
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const STEPS = [850, 12_400, 380_000, 6_200_000, 91_000_000, 2_700_000_000, 14_000_000_000];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Climb: each step jumps one order of magnitude and the word changes.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '27px' : '82px';
  const flow = document.createElement('number-flow');
  flow.format = { notation: 'compact', compactDisplay: 'long' };
  col.append(flow);
  stage.root.append(col);

  let step = 0;
  flow.update(STEPS[step]);

  const go = (to: number): void => {
    step = Math.max(0, Math.min(STEPS.length - 1, to));
    flow.update(STEPS[step]);
    stage.info(`flow.update(${STEPS[step]})`);
  };

  if (stage.preview) {
    // Climb to the top, then fall back to the start.
    stage.every(1400, () => go(step === STEPS.length - 1 ? 0 : step + 1));
    stage.say("compactDisplay: 'long'");
  } else {
    stage.say("compactDisplay 'long' writes out 'thousand', 'million' and 'billion'.");
    stage.button('Climb', { onClick: () => go(step + 1) });
    stage.button('Fall', { onClick: () => go(step - 1) });
    stage.button('Reset', { onClick: () => go(0) });
  }

  return stage.dispose;
};

export default mount;
