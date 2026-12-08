// Unit style: format { style: 'unit', unit, unitDisplay } with short, long and narrow side by side
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const UNITS = [
  { unit: 'kilometer-per-hour', value: 88 },
  { unit: 'celsius', value: 21.5 },
  { unit: 'kilobyte', value: 640 },
  { unit: 'liter', value: 3.2 },
  { unit: 'kilogram', value: 72 },
];
const DISPLAYS = ['short', 'long', 'narrow'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each press picks the next unit; the unit text fades while the digits roll.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '12px' : '34px';
  col.style.width = '100%';
  col.style.maxWidth = stage.preview ? 'none' : '20em';

  const flows = DISPLAYS.map((display) => {
    const line = document.createElement('div');
    line.className = 'line';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = display;
    const flow = document.createElement('number-flow');
    flow.locales = 'en-US';
    col.append(line);
    line.append(tag, flow);
    return flow;
  });
  stage.root.append(col);

  let n = -1;
  const next = (): void => {
    const { unit, value } = UNITS[++n % UNITS.length]!;
    flows.forEach((flow, i) => {
      // A new format object per change: format is compared by identity.
      flow.format = { style: 'unit', unit, unitDisplay: DISPLAYS[i] };
      flow.update(value);
    });
    stage.info(`unit: '${unit}', value ${value}`);
  };
  next();

  if (stage.preview) {
    stage.every(1700, next);
    stage.say('unit + unitDisplay');
  } else {
    stage.say('unitDisplay picks short, long or narrow wording for the same unit.');
    stage.button('Next unit', { onClick: next });
  }

  return stage.dispose;
};

export default mount;
