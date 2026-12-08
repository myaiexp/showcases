// Virtual renderSlide And Cache: slides built from objects, with a render counter and a cache toggle
import Swiper from 'swiper';
import { Virtual } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/virtual';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

interface Item {
  n: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Drag back and forth: with cache on, slides you have seen are not rendered again.' });

  const items: Item[] = Array.from({ length: 500 }, (_, n) => ({ n }));
  let renders = 0;
  let cache = true;

  const build = (initial: number): Swiper => {
    const swiperEl = h('div.swiper', [h('div.swiper-wrapper')]);
    stage.root.replaceChildren(swiperEl);
    renders = 0;
    const swiper = stage.own(
      new Swiper(swiperEl, {
        modules: [Virtual],
        slidesPerView: stage.preview ? 2 : 3,
        spaceBetween: 12,
        grabCursor: true,
        initialSlide: initial,
        virtual: {
          slides: items,
          cache,
          // renderSlide gets the item and its index and returns the slide element.
          renderSlide: (slide: unknown, index: number) => {
            const item = slide as Item;
            renders += 1;
            return h('div.swiper-slide', [
              h('img', { src: picture(item.n, 300, 260), alt: '' }),
              h('div.cap', `#${index + 1} · ${scene(item.n).title}`),
            ]);
          },
        },
      }),
    );
    const report = (): void => {
      const cached = Object.keys(swiper.virtual.cache).length;
      stage.info(`cache: ${cache}  ·  renderSlide calls: ${renders}  ·  cached elements: ${cached}  ·  in the DOM: ${swiper.slides.length}`);
      if (stage.preview) stage.say(`renderSlide calls: ${renders}`);
    };
    swiper.on('virtualUpdate', report);
    report();
    return swiper;
  };

  let swiper = build(0);

  if (stage.preview) {
    let dir = 1;
    stage.every(1200, () => {
      if (swiper.activeIndex >= 8) dir = -1;
      if (swiper.activeIndex <= 0) dir = 1;
      swiper.slideTo(swiper.activeIndex + dir * 2, 500);
    });
  } else {
    stage.say('renderSlide: each item becomes a slide element; the cache keeps those elements for reuse.');
    stage.toggle('cache', {
      checked: cache,
      onChange: (v) => {
        cache = v;
        const at = swiper.activeIndex;
        swiper.destroy(true, true);
        swiper = build(at);
      },
    });
    stage.button('Back 2', { onClick: () => swiper.slideTo(swiper.activeIndex - 2) });
    stage.button('Forward 2', { onClick: () => swiper.slideTo(swiper.activeIndex + 2) });
  }

  return stage.dispose;
};

export default mount;
