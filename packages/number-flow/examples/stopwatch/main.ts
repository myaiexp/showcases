// A stopwatch: minutes, seconds and hundredths that never stop rolling, with lap times
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Start, stop and lap. The hundredths update every 50 ms.' });
  const watch = document.createElement('div');
  watch.className = 'watch';
  watch.style.fontSize = stage.preview ? '40px' : '76px';
  const laps = document.createElement('ol');
  laps.className = 'laps';
  laps.style.fontSize = stage.preview ? '11px' : '15px';
  stage.root.append(watch, laps);

  const part = (cls: string) => {
    const flow = document.createElement('number-flow');
    flow.className = cls;
    flow.format = { minimumIntegerDigits: 2 };
    // These change many times a second: the docs' case for will-change.
    flow.setAttribute('data-will-change', '');
    return flow;
  };
  const minutes = part('min');
  const seconds = part('sec');
  // 59 → 00 is one step forward instead of a spin back through 4, 3, 2, 1.
  seconds.digits = { 1: { max: 5 } };
  const hundredths = part('hun');
  // Fast and linear, so a new value never waits behind the previous spin.
  hundredths.spinTiming = { duration: 120, easing: 'linear' };
  hundredths.trend = 1;
  const sep = (text: string) => Object.assign(document.createElement('span'), { className: 'sep', textContent: text });
  watch.append(minutes, sep(':'), seconds, sep('.'), hundredths);

  let elapsed = 0; // ms
  let running = true;
  let lastLap = 0;
  const show = () => {
    minutes.update(Math.floor(elapsed / 60000) % 60);
    seconds.update(Math.floor(elapsed / 1000) % 60);
    hundredths.update(Math.floor(elapsed / 10) % 100);
  };
  show();

  stage.every(50, () => {
    if (!running) return;
    elapsed += 50;
    show();
  });

  const lap = () => {
    const item = document.createElement('li');
    const t = elapsed - lastLap;
    lastLap = elapsed;
    item.textContent = `${(t / 1000).toFixed(2)} s`;
    laps.prepend(item);
    while (laps.children.length > 3) laps.lastElementChild!.remove();
  };
  if (stage.preview) stage.every(3700, lap);

  stage.button('Start / stop', { onClick: () => (running = !running) });
  stage.button('Lap', { onClick: lap });
  stage.button('Reset', {
    onClick: () => {
      elapsed = lastLap = 0;
      laps.replaceChildren();
      show();
    },
  });
  stage.say('Three flows: minutes, seconds (digits max 5 on the tens) and hundredths');

  return stage.dispose;
};

export default mount;
