// A button that is disabled between animationsstart and animationsfinish
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Try clicking Roll while the digits move: it is disabled until animationsfinish.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '60px' : '100px';

  const flow = document.createElement('number-flow');
  flow.format = { minimumIntegerDigits: 3 };
  const roll = document.createElement('button');
  roll.type = 'button';
  roll.className = 'roll';
  roll.textContent = 'Roll';
  box.append(flow, roll);
  stage.root.append(box);

  flow.addEventListener('animationsstart', () => {
    roll.disabled = true;
    roll.textContent = 'Rolling...';
  }, { signal: stage.signal });
  flow.addEventListener('animationsfinish', () => {
    roll.disabled = false;
    roll.textContent = 'Roll';
  }, { signal: stage.signal });

  flow.update(7);
  const go = () => {
    if (roll.disabled) return;
    flow.update(Math.floor(Math.random() * 1000));
  };
  roll.addEventListener('click', go, { signal: stage.signal });
  // Cards have no pointer: press the button by script.
  if (stage.preview) stage.every(2600, () => roll.click());

  stage.say('Roll is disabled while the number moves');
  return stage.dispose;
};

export default mount;
