// Loading="lazy" images with a spinner until they arrive
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Each picture is given its src a little later than the last. The spinner goes when its picture appears." });
  const slide = (i: number, delay: number): HTMLElement => {
    const img = h('img', { loading: 'lazy', alt: scene(i).title });
    // Local data: URLs load instantly, so the src is set after a delay to make the wait visible.
    stage.after(delay, () => {
      img.src = picture(i);
    });
    return h('div.swiper-slide', [img, h('div.swiper-lazy-preloader'), h('span.cap', scene(i).title)]);
  };

  const swiperEl = h('div.swiper', [h('div.swiper-wrapper')]);
  stage.root.append(swiperEl);

  const create = (): Swiper => {
    const wrapper = swiperEl.querySelector('.swiper-wrapper')!;
    wrapper.replaceChildren(...range(6).map((i) => slide(i, (stage.preview ? 1400 : 1800) + i * 1100)));
    const sw = stage.own(new Swiper(swiperEl, { lazyPreload: true, lazyPreloadPrevNext: 1 }));
    const report = (): void => {
      const waiting = swiperEl.querySelectorAll('.swiper-lazy-preloader').length;
      stage.info(`slides still showing a preloader: ${waiting} of ${sw.slides.length}  ·  activeIndex: ${sw.activeIndex}`);
    };
    sw.on('slideChange', report);
    sw.el.addEventListener('load', report, { capture: true, signal: stage.signal });
    report();
    return sw;
  };
  let swiper = create();

  if (stage.preview) {
    stage.say('<img loading="lazy"> + .swiper-lazy-preloader');
    stage.play(async () => {
      for (;;) {
        await stage.wait(2400);
        swiper.slideNext();
        await stage.wait(3600);
        swiper.destroy(true, true);
        swiper = create();
      }
    });
  } else {
    stage.say('The spinner is removed by Swiper itself on the image load event; nothing in this file removes it.');
    stage.button('Reload the pictures', {
      onClick: () => {
        swiper.destroy(true, true);
        swiper = create();
      },
    });
    stage.button('Next', { onClick: () => swiper.slideNext() });
  }

  return stage.dispose;
};

export default mount;
