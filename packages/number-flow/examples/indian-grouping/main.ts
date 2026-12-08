// Indian grouping: locales 'en-IN' groups lakh and crore while the value climbs
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const STEPS = [950, 4_200, 38_000, 125_000, 1_450_000, 32_000_000, 1_250_000_000, 12_500_000_000];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Past 99,999 the en-IN separators fall every two digits: 1,25,000 is a lakh, 1,00,00,000 a crore.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '22px' : '48px';
  col.style.width = '100%';
  col.style.maxWidth = stage.preview ? 'none' : '15em';

  const make = (locale: string): HTMLElementTagNameMap['number-flow'] => {
    const line = document.createElement('div');
    line.className = 'line';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = locale;
    const flow = document.createElement('number-flow');
    flow.locales = locale;
    line.append(tag, flow);
    col.append(line);
    return flow;
  };
  const india = make('en-IN');
  const us = make('en-US');
  stage.root.append(col);

  let step = 0;
  const go = (to: number): void => {
    step = Math.max(0, Math.min(STEPS.length - 1, to));
    india.update(STEPS[step]);
    us.update(STEPS[step]);
    stage.info(`flow.update(${STEPS[step]})`);
  };
  go(0);

  if (stage.preview) {
    stage.every(1200, () => go(step === STEPS.length - 1 ? 0 : step + 1));
    stage.say('locales: en-IN vs en-US');
  } else {
    stage.say('Climb the value and watch the commas land in different places.');
    stage.button('Climb', { onClick: () => go(step + 1) });
    stage.button('Fall', { onClick: () => go(step - 1) });
    stage.button('Reset', { onClick: () => go(0) });
  }

  return stage.dispose;
};

export default mount;
