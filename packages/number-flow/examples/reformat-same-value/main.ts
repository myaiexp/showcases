// Reformat same value: assign a new format, then update() with no argument to re-render it
import 'number-flow';
import type { Format } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const FORMATS: { label: string; format: Format }[] = [
  { label: '{}', format: {} },
  { label: "{ style: 'currency', currency: 'USD' }", format: { style: 'currency', currency: 'USD' } },
  { label: "{ notation: 'compact' }", format: { notation: 'compact' } },
  { label: '{ minimumFractionDigits: 3 }', format: { minimumFractionDigits: 3 } },
  { label: "{ style: 'unit', unit: 'kilometer' }", format: { style: 'unit', unit: 'kilometer' } },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The value stays 1234567.891. Only the format changes.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '20px' : '72px';
  const flow = document.createElement('number-flow');
  const code = document.createElement('div');
  code.className = 'code';
  col.append(flow, code);
  stage.root.append(col);

  flow.update(1234567.891);

  const use = (i: number): void => {
    const pick = FORMATS[i]!;
    // A new object: format is compared by identity, then update() with no argument re-renders.
    flow.format = { ...pick.format };
    flow.update();
    code.textContent = `flow.format = ${pick.label}`;
    stage.info(`flow.format = ${pick.label}\nflow.update()   // value is still ${flow.value}`);
  };
  use(0);

  if (stage.preview) {
    stage.every(1700, (i) => use((i + 1) % FORMATS.length));
    stage.say('same value, new format');
  } else {
    stage.say('Each press assigns a new format object and calls update() without an argument.');
    FORMATS.forEach((f, i) => stage.button(f.label, { onClick: () => use(i) }));
  }

  return stage.dispose;
};

export default mount;
