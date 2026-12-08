// Sign display: one changing value shown with every signDisplay option
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const SIGNS = ['auto', 'always', 'exceptZero', 'negative', 'never'] as const;
const VALUES = [12, -7, 0, 35, -18, 0, 4];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The value passes through positive, negative and zero.' });

  const row = document.createElement('div');
  row.className = 'row';
  row.style.fontSize = stage.preview ? '17px' : '44px';

  const flows = SIGNS.map((signDisplay) => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = signDisplay;
    const flow = document.createElement('number-flow');
    flow.format = { signDisplay };
    cell.append(tag, flow);
    row.append(cell);
    return flow;
  });
  stage.root.append(row);

  let n = 0;
  const show = (value: number): void => {
    for (const flow of flows) flow.update(value);
    stage.info(`flow.update(${value})`);
  };
  show(VALUES[0]!);

  if (stage.preview) {
    stage.every(1400, () => show(VALUES[++n % VALUES.length]!));
    stage.say('signDisplay');
  } else {
    stage.say("'always' adds + to positives, 'exceptZero' skips zero, 'negative' also drops the sign of -0, 'never' hides all.");
    stage.button('Next value', { onClick: () => show(VALUES[++n % VALUES.length]!) });
    stage.button('Negate', { onClick: () => show(-Number(flows[0]!.value)) });
    stage.button('Zero', { onClick: () => show(0) });
  }

  return stage.dispose;
};

export default mount;
