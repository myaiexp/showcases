// Approximate prefix: numberPrefix swaps between '~', '≈' and nothing while the value changes
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const PREFIXES = ['~', '≈', ''];
const VALUES = [1200, 4850, 310, 72_000, 905, 18_400];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The prefix is a symbol part: it fades in and out, and the digits slide over to make room.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '56px' : '104px';
  const flow = document.createElement('number-flow');
  flow.format = { maximumFractionDigits: 0 };
  const code = document.createElement('div');
  code.className = 'code';
  col.append(flow, code);
  stage.root.append(col);

  let n = 0;
  const show = (prefix: string, value: number): void => {
    flow.numberPrefix = prefix;
    flow.update(value);
    code.textContent = `numberPrefix = '${prefix}'`;
    stage.info(`flow.numberPrefix = '${prefix}'\nflow.update(${value})`);
  };
  show(PREFIXES[0]!, VALUES[0]!);

  if (stage.preview) {
    stage.every(1500, () => {
      n++;
      show(PREFIXES[n % PREFIXES.length]!, VALUES[n % VALUES.length]!);
    });
    stage.say('numberPrefix');
  } else {
    stage.say('Set numberPrefix, then call update(): the prefix applies on the next update.');
    stage.button("'~'", { onClick: () => show('~', Math.round(Math.random() * 99_999)) });
    stage.button("'≈'", { onClick: () => show('≈', Math.round(Math.random() * 99_999)) });
    stage.button('none', { onClick: () => show('', Math.round(Math.random() * 99_999)) });
  }

  return stage.dispose;
};

export default mount;
