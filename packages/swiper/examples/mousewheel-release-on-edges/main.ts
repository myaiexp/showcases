// At the first or last slide the wheel goes back to the page
import Swiper from 'swiper';
import { Mousewheel } from 'swiper/modules';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', `${i + 1}. ${scene(i).title}`)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Scroll down over the slider until the last slide, then keep scrolling." });
  const badge = h('div.badge', 'wheel to start');
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(4).map(slide))]);
  stage.root.append(swiperEl, badge);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Mousewheel],
      speed: 450,
      mousewheel: { enabled: true, releaseOnEdges: true },
    }),
  );

  let events = 0;
  let released = 0;
  swiperEl.addEventListener(
    'wheel',
    (e) => {
      events += 1;
      if (!e.defaultPrevented) released += 1;
      badge.textContent = e.defaultPrevented ? 'slider took the wheel' : 'released to the page';
      badge.classList.toggle('free', !e.defaultPrevented);
      stage.info(`wheel events: ${events}  ·  released to the page: ${released}  ·  activeIndex: ${swiper.activeIndex}  ·  isEnd: ${swiper.isEnd}`);
    },
    { signal: stage.signal },
  );

  if (stage.preview) {
    stage.say('mousewheel: { releaseOnEdges: true }');
    stage.play(async () => {
      for (;;) {
        await stage.wait(1500);
        swiperEl.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true }));
        if (swiper.isEnd) {
          await stage.wait(1500);
          swiper.slideTo(0, 0);
        }
      }
    });
  } else {
    stage.say('The slider scrolls through its slides first; once it is on an edge the wheel belongs to the page again.');
    stage.info('no wheel events yet');
    stage.toggle('releaseOnEdges', {
      checked: true,
      onChange: (on) => {
        Object.assign(swiper.params.mousewheel as object, { releaseOnEdges: on });
      },
    });
  }

  return stage.dispose;
};

export default mount;
