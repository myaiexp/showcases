// Finish in flight: animated = false mid-spin finishes the running animations and fires animationsfinish
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Start a 4 s spin, then set animated = false while it runs.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '56px' : '104px';
  const flow = document.createElement('number-flow');
  const slow = { duration: 4000, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' };
  flow.transformTiming = slow;
  flow.spinTiming = slow;
  flow.opacityTiming = { duration: 2000, easing: 'ease-out' };
  const state = document.createElement('div');
  state.className = 'state';
  col.append(flow, state);
  stage.root.append(col);

  const log = { start: 0, finish: 0, last: 'idle' };
  const report = (): void => {
    state.textContent = `${log.last}  ·  start ${log.start}  finish ${log.finish}`;
    stage.info(`flow.animated = ${flow.animated}\nanimationsstart  x ${log.start}\nanimationsfinish x ${log.finish}`);
  };
  flow.addEventListener(
    'animationsstart',
    () => {
      log.start++;
      log.last = 'spinning';
      report();
    },
    { signal: stage.signal },
  );
  flow.addEventListener(
    'animationsfinish',
    () => {
      log.finish++;
      log.last = 'finished';
      report();
    },
    { signal: stage.signal },
  );

  flow.update(1000);
  report();
  const spin = (value: number): void => flow.update(value);

  if (stage.preview) {
    stage.play(async () => {
      for (let i = 1; ; i++) {
        flow.animated = true;
        spin(i % 2 ? 8642 : 1357);
        await stage.wait(1200);
        flow.animated = false; // finish() every running animation at once
        log.last = 'animated = false';
        report();
        await stage.wait(1800);
        flow.animated = true;
        await stage.wait(600);
      }
    });
    stage.say('animated = false finishes the spin');
  } else {
    stage.say('Setting animated = false calls finish() on the running animations, so the digits land at once.');
    stage.button('Spin to random', { onClick: () => spin(Math.floor(Math.random() * 10_000)) });
    stage.button('animated = false', {
      onClick: () => {
        flow.animated = false;
        log.last = 'animated = false';
        report();
      },
    });
    stage.button('animated = true', {
      onClick: () => {
        flow.animated = true;
        log.last = 'animated = true';
        report();
      },
    });
  }

  return stage.dispose;
};

export default mount;
