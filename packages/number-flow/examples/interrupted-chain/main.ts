// Rapid updates: five update() calls produce one animationsstart and one animationsfinish
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each update aborts the pending finish event and does not send a second start.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '54px' : '90px';

  const flow = document.createElement('number-flow');
  const stats = document.createElement('div');
  stats.className = 'stats';
  box.append(flow, stats);
  stage.root.append(box);

  const count = { updates: 0, starts: 0, finishes: 0 };
  const draw = () => {
    stats.replaceChildren();
    for (const [name, value] of Object.entries(count)) {
      const cell = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = name;
      const num = document.createElement('number-flow');
      cell.append(label, num);
      stats.append(cell);
      num.update(value);
    }
  };
  draw();
  flow.addEventListener('animationsstart', () => { count.starts++; draw(); }, { signal: stage.signal });
  flow.addEventListener('animationsfinish', () => { count.finishes++; draw(); }, { signal: stage.signal });

  let value = 100;
  flow.update(value);
  let busy = false;
  const burst = () => {
    if (busy) return;
    busy = true;
    stage.play(async () => {
      for (let i = 0; i < 5; i++) {
        value += 37 + i * 11;
        count.updates++;
        flow.update(value);
        await stage.wait(180);
      }
      busy = false;
    });
  };
  stage.every(4200, burst);
  stage.button('Burst of 5', { onClick: burst });

  stage.say('5 updates, 1 start, 1 finish');
  return stage.dispose;
};

export default mount;
