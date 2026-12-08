// String values: update() accepts numeric strings, so decimals stay exact where floats drift
import 'number-flow';
import type { Value } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const PAIRS: [string, string][] = [
  ['0.1', '0.2'],
  ['0.7', '0.1'],
  ['1.1', '2.2'],
  ['0.3', '0.6'],
  ['4.35', '100'],
];

// Adds two non-negative decimal strings with BigInt, so no float is ever involved.
function addDecimals(a: string, b: string): string {
  const [ai = '0', af = ''] = a.split('.');
  const [bi = '0', bf = ''] = b.split('.');
  const d = Math.max(af.length, bf.length);
  const total = BigInt(ai + af.padEnd(d, '0')) + BigInt(bi + bf.padEnd(d, '0'));
  const s = total.toString().padStart(d + 1, '0');
  return d ? `${s.slice(0, -d)}.${s.slice(-d)}` : s;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type two decimals: the same sum is passed once as a number and once as strings.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '17px' : '34px';
  const sum = document.createElement('div');
  sum.className = 'sum';

  const make = (label: string): HTMLElementTagNameMap['number-flow'] => {
    const cell = document.createElement('div');
    cell.className = 'cell wide';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = label;
    const flow = document.createElement('number-flow');
    // Twenty fraction digits are enough to reveal the float's noise.
    flow.format = { minimumFractionDigits: 1, maximumFractionDigits: 20 };
    cell.append(tag, flow);
    col.append(cell);
    return flow;
  };
  col.append(sum);
  const floaty = make('update(Number(a) + Number(b))');
  const exact = make("update(addDecimals(a, b))  // a string");
  stage.root.append(col);

  let a = PAIRS[0]![0];
  let b = PAIRS[0]![1];
  const show = (): void => {
    sum.textContent = `${a} + ${b}`;
    floaty.update(Number(a) + Number(b));
    exact.update(addDecimals(a, b) as unknown as Value); // the typings say number, the runtime takes strings
    stage.info(`number: ${Number(a) + Number(b)}\nstring: ${addDecimals(a, b)}`);
  };
  show();

  if (stage.preview) {
    stage.every(2000, (i) => {
      [a, b] = PAIRS[(i + 1) % PAIRS.length]!;
      show();
    });
    stage.say('floats drift, strings stay exact');
  } else {
    stage.say('Both flows use maximumFractionDigits: 20; only the string path stays exact.');
    const valid = /^\d{1,6}(\.\d{1,8})?$/;
    stage.text('a', { value: a, size: 10, onChange: (v) => valid.test(v) && ((a = v), show()) });
    stage.text('b', { value: b, size: 10, onChange: (v) => valid.test(v) && ((b = v), show()) });
    let at = 0;
    stage.button('Next pair', {
      onClick: () => {
        at = (at + 1) % PAIRS.length;
        [a, b] = PAIRS[at]!;
        show();
      },
    });
  }

  return stage.dispose;
};

export default mount;
