// Use grouping: useGrouping auto, always, min2 and false place the thousands separator differently
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const SETUPS = [
  { label: "'auto'", useGrouping: 'auto' },
  { label: "'always'", useGrouping: 'always' },
  { label: "'min2'", useGrouping: 'min2' },
  { label: 'false', useGrouping: false },
] as const;
const VALUES = [1234, 12_345, 987_654_321, 4096, 54_321, 999];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Spanish (es-ES) does not group four-digit numbers by default, so the options differ visibly.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '16px' : '36px';
  col.style.width = '100%';
  col.style.maxWidth = stage.preview ? 'none' : '16em';

  const flows = SETUPS.map(({ label, useGrouping }) => {
    const line = document.createElement('div');
    line.className = 'line';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = label;
    const flow = document.createElement('number-flow');
    flow.locales = 'es-ES';
    flow.format = { useGrouping };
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
    stage.say('useGrouping (es-ES)');
  } else {
    stage.say("'always' groups 1.234, 'min2' waits for five digits, false never groups.");
    stage.button('Next value', { onClick: () => show(VALUES[++n % VALUES.length]!) });
  }

  return stage.dispose;
};

export default mount;
