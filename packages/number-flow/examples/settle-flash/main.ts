// Flash a highlight with element.animate each time the number finishes settling
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The glow starts at animationsfinish, not at update().' });
  const card = document.createElement('div');
  card.className = 'tile';
  card.style.fontSize = stage.preview ? '38px' : '76px';

  const flow = document.createElement('number-flow');
  flow.format = { style: 'currency', currency: 'USD' };
  flow.numberSuffix = ' total';
  card.append(flow);
  stage.root.append(card);

  const flash = () => {
    card.animate(
      [
        { boxShadow: '0 0 0 0 rgba(124,240,193,0.9)', backgroundColor: '#24473b' },
        { boxShadow: '0 0 0 0.25em rgba(124,240,193,0)', backgroundColor: '#1a1f2a' },
      ],
      { duration: 900, easing: 'ease-out' },
    );
    stage.say('animationsfinish: settled');
  };
  flow.addEventListener('animationsfinish', flash, { signal: stage.signal });
  flow.addEventListener('animationsstart', () => stage.say('animationsstart: moving'), { signal: stage.signal });

  let total = 240;
  flow.update(total);
  const next = () => {
    total = Math.round((total + (Math.random() - 0.3) * 400) * 100) / 100;
    flow.update(Math.max(10, total));
  };
  stage.every(2600, next);
  stage.button('Update', { onClick: next });

  stage.say('Waiting for the next update');
  return stage.dispose;
};

export default mount;
