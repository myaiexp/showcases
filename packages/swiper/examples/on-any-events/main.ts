// Any Event: onAny catches every event by name; once and off add and remove handlers
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, hint: 'Every event name Swiper emits is counted here.' });

  const table = h('div.counts');
  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(5).map((i) => h('div.swiper-slide', { style: `background:${scene(i + 8).tint}` }, `${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl, table);

  const counts = new Map<string, number>();
  const render = (): void => {
    table.replaceChildren(
      ...[...counts].sort((a, b) => b[1] - a[1]).map(([name, n]) => h('span', [h('b', String(n)), name])),
    );
  };
  const swiper = stage.own(new Swiper(swiperEl, { spaceBetween: 10, speed: 500 }));

  // onAny receives the event name first, then that event's own arguments.
  const any = (name: string): void => {
    counts.set(name, (counts.get(name) ?? 0) + 1);
    render();
  };
  swiper.onAny(any);
  // once: fires a single time, then removes itself.
  swiper.once('reachEnd', () => stage.info("once('reachEnd') fired, and is gone now"));
  stage.info("once('reachEnd') waiting");

  const step = (): void => {
    if (swiper.isEnd) swiper.slideTo(0);
    else swiper.slideNext();
  };

  if (stage.preview) {
    stage.every(1100, step);
    stage.say('swiper.onAny((name) => …)');
  } else {
    stage.say('onAny is a catch-all handler; offAny removes it.');
    stage.button('slideNext()', { onClick: step });
    stage.button('offAny(handler)', { onClick: () => (swiper.offAny(any), stage.info('offAny: counting stopped')) });
    stage.button('Clear', { onClick: () => (counts.clear(), render()) });
  }

  return stage.dispose;
};

export default mount;
