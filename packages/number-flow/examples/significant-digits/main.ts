// Significant digits: maximumSignificantDigits and minimumSignificantDigits keep the precision constant
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const SETUPS = [
  { label: 'maxSig 2', format: { maximumSignificantDigits: 2 } },
  { label: 'maxSig 4', format: { maximumSignificantDigits: 4 } },
  { label: 'minSig 4', format: { minimumSignificantDigits: 4 } },
];
const VALUES = [123456, 0.004567, 98.7654, 7, 2048.5, 0.5];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Values of very different size keep the same number of significant digits.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '19px' : '40px';
  col.style.width = '100%';
  col.style.maxWidth = stage.preview ? 'none' : '16em';

  const flows = SETUPS.map(({ label, format }) => {
    const line = document.createElement('div');
    line.className = 'line';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = label;
    const flow = document.createElement('number-flow');
    flow.format = format;
    line.append(tag, flow);
    col.append(line);
    return flow;
  });
  stage.root.append(col);

  let n = 0;
  const show = (value: number): void => {
    for (const flow of flows) flow.update(value);
    stage.info(`flow.update(${value})`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(1500, () => show(VALUES[++n % VALUES.length]!));
    stage.say('significant digits');
  } else {
    stage.say('maximumSignificantDigits rounds 123456 to 120000; minimumSignificantDigits pads 7 to 7.000.');
    stage.button('Next value', { onClick: () => show(VALUES[++n % VALUES.length]!) });
  }

  return stage.dispose;
};

export default mount;
