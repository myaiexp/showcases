// Log animationsstart and animationsfinish with timestamps
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The first update() never animates, so it logs nothing.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '44px' : '72px';

  const flow = document.createElement('number-flow');
  flow.format = { style: 'currency', currency: 'USD' };
  const log = document.createElement('ol');
  log.className = 'log';
  box.append(flow, log);
  stage.root.append(box);

  const t0 = performance.now();
  const lines: { name: string; ms: number }[] = [];
  const record = (name: string) => {
    lines.push({ name, ms: Math.round(performance.now() - t0) });
    const shown = lines.slice(-(stage.preview ? 4 : 6));
    log.replaceChildren();
    for (const line of shown) {
      const item = document.createElement('li');
      item.dataset.kind = line.name;
      item.textContent = `${String(line.ms).padStart(6, ' ')} ms  ${line.name}`;
      log.append(item);
    }
    stage.info(lines.map((l) => `${String(l.ms).padStart(6, ' ')} ms  ${l.name}`).join('\n'));
  };
  flow.addEventListener('animationsstart', () => record('animationsstart'), { signal: stage.signal });
  flow.addEventListener('animationsfinish', () => record('animationsfinish'), { signal: stage.signal });

  let price = 19.99;
  flow.update(price);
  const next = () => {
    price = Math.round((price * (0.6 + Math.random() * 1.2) + 5) * 100) / 100;
    flow.update(price);
  };
  stage.every(2600, next);
  stage.button('Update', { onClick: next });

  stage.say('Start and finish events, 900 ms apart by default');
  return stage.dispose;
};

export default mount;
