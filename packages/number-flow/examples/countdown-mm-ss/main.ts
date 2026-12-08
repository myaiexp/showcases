// A mm:ss countdown from two flows; the seconds flow caps its tens digit at 5 and trends down
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const START = 2 * 60 + 4;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The tens of seconds only has faces 0 to 5, so :00 to :59 is a single step down.' });
  const clock = document.createElement('div');
  clock.className = 'clock';
  clock.style.fontSize = stage.preview ? '54px' : '96px';

  const minutes = document.createElement('number-flow');
  minutes.format = { minimumIntegerDigits: 2 };
  minutes.trend = -1;

  const colon = document.createElement('span');
  colon.className = 'colon';
  colon.textContent = ':';

  const seconds = document.createElement('number-flow');
  seconds.format = { minimumIntegerDigits: 2 };
  seconds.trend = -1;
  seconds.digits = { 1: { max: 5 } }; // before the first update()

  clock.append(minutes, colon, seconds);
  stage.root.append(clock);

  let left = START;
  const show = () => {
    minutes.update(Math.floor(left / 60));
    seconds.update(left % 60);
    stage.info(`remaining ${left} s -> minutes ${Math.floor(left / 60)}, seconds ${left % 60}`);
  };
  show();

  let running = true;
  stage.every(stage.preview ? 900 : 1000, () => {
    if (!running) return;
    left = left > 0 ? left - 1 : START;
    show();
  });

  stage.toggle('Running', { checked: true, onChange: (on) => (running = on) });
  stage.button('Reset to 2:04', {
    onClick: () => {
      left = START;
      show();
    },
  });
  stage.button('Jump to 1:00', {
    onClick: () => {
      left = 60;
      show();
    },
  });

  stage.say('Minutes and seconds are separate flows; seconds wraps :00 to :59 in one step');
  return stage.dispose;
};

export default mount;
