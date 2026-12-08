// Accounting sign: currencySign 'accounting' wraps negatives in parentheses, standard uses a minus
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const BALANCES = [1280.5, -420, -1999.5, 350, -72.25, 8400];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The balance crosses zero: watch the minus sign and the parentheses.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '17px' : '46px';
  col.style.width = '100%';
  col.style.maxWidth = stage.preview ? 'none' : '14em';

  const make = (label: string, currencySign: 'standard' | 'accounting'): HTMLElementTagNameMap['number-flow'] => {
    const line = document.createElement('div');
    line.className = 'line';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = label;
    const flow = document.createElement('number-flow');
    flow.format = { style: 'currency', currency: 'USD', currencySign };
    line.append(tag, flow);
    col.append(line);
    return flow;
  };
  const standard = make("'standard'", 'standard');
  const accounting = make("'accounting'", 'accounting');
  stage.root.append(col);

  let n = 0;
  const show = (value: number): void => {
    standard.update(value);
    accounting.update(value);
    stage.info(`flow.update(${value})`);
  };
  show(BALANCES[0]!);

  if (stage.preview) {
    stage.every(1500, () => show(BALANCES[++n % BALANCES.length]!));
    stage.say("currencySign: 'accounting'");
  } else {
    stage.say('Accounting style shows negative amounts in parentheses.');
    stage.button('Next balance', { onClick: () => show(BALANCES[++n % BALANCES.length]!) });
    stage.button('Negate', { onClick: () => show(-Number(standard.value)) });
  }

  return stage.dispose;
};

export default mount;
