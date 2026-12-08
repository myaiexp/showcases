// Locale tour: the locales property gives one number six different separators
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const LOCALES = ['en-US', 'de-DE', 'fr-FR', 'de-CH', 'ja-JP', 'en-IN'];
const VALUES = [1234567.89, 98765.43, 4500000.5, 7.25, 31415926.53];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Locales change grouping and decimal marks, and en-IN groups in lakh and crore.' });

  const row = document.createElement('div');
  row.className = 'row';
  row.style.fontSize = stage.preview ? '14px' : '30px';
  row.style.width = '100%';

  const flows = LOCALES.map((locale) => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = locale;
    const flow = document.createElement('number-flow');
    flow.locales = locale;
    flow.format = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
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
    stage.every(1600, () => show(VALUES[++n % VALUES.length]!));
    stage.say('locales');
  } else {
    stage.say('Same number, six locales: separators are symbols and fade in step with the digits.');
    stage.button('Next value', { onClick: () => show(VALUES[++n % VALUES.length]!) });
  }

  return stage.dispose;
};

export default mount;
