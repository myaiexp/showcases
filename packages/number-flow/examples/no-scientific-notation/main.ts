// Large numbers with notation: 'compact', because scientific and engineering are not supported
import 'number-flow';
import type { Format } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [1234567, 8.4e9, 52_300_000_000, 6.7e12, 91_000];

// The Format type drops 'scientific' and 'engineering' from Intl's notation options:
// @ts-expect-error Type '"scientific"' is not assignable to the notation of Format
const rejected: Format = { notation: 'scientific' };
void rejected;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Use compact, or format the parts yourself with prefix and suffix.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '50px' : '86px';

  const flow = document.createElement('number-flow');
  flow.format = { notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 };
  const sci = document.createElement('div');
  sci.className = 'sci';
  box.append(flow, sci);
  stage.root.append(box);

  const sciFormat = new Intl.NumberFormat('en-US', { notation: 'scientific', maximumFractionDigits: 2 });
  let index = 0;
  const show = (value: number) => {
    flow.update(value);
    sci.textContent = `scientific: ${sciFormat.format(value)} (not supported)`;
  };
  show(VALUES[0]!);

  const next = () => {
    index = (index + 1) % VALUES.length;
    show(VALUES[index]!);
  };
  stage.every(2200, next);
  stage.button('Next value', { onClick: next });
  stage.select<'short' | 'long'>('compactDisplay', {
    options: [
      { value: 'short', label: 'short' },
      { value: 'long', label: 'long' },
    ],
    value: 'short',
    onChange: (mode) => {
      flow.format = { notation: 'compact', compactDisplay: mode, maximumFractionDigits: 1 };
      flow.update();
    },
  });

  stage.say('compact notation works; scientific does not');
  return stage.dispose;
};

export default mount;
