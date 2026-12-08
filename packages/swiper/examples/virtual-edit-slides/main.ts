// Virtual Append Prepend Remove: editing the slides array through swiper.virtual
import Swiper from 'swiper';
import { Virtual } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/virtual';
import type { Mount } from '@/types.ts';
import { h } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Add slides at either end or remove the active one: the list is swiper.virtual.slides.' });

  let serial = 0;
  const make = (): string => {
    serial += 1;
    return `<b>${serial}</b><span>created ${serial}</span>`;
  };
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper')]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Virtual],
      slidesPerView: stage.preview ? 2 : 3,
      spaceBetween: 12,
      grabCursor: true,
      virtual: { slides: Array.from({ length: 8 }, make) },
    }),
  );

  const report = (): void => {
    stage.info(`slides: ${swiper.virtual.slides.length}  ·  active: ${swiper.activeIndex}  ·  rendered: ${swiper.virtual.from}…${swiper.virtual.to}`);
    if (stage.preview) stage.say(`${swiper.virtual.slides.length} slides, active ${swiper.activeIndex}`);
  };
  swiper.on('virtualUpdate', report);
  report();

  if (stage.preview) {
    // A scripted editor: append, prepend and remove in turn, then move on.
    stage.play(async () => {
      for (;;) {
        await stage.wait(1200);
        swiper.virtual.appendSlide(make());
        await stage.wait(900);
        swiper.virtual.prependSlide(make());
        await stage.wait(900);
        swiper.slideNext(500);
        await stage.wait(900);
        swiper.virtual.removeSlide(swiper.activeIndex);
        await stage.wait(900);
        if (swiper.virtual.slides.length > 14) swiper.virtual.removeSlide([0, 1, 2, 3]);
        swiper.slideNext(500);
      }
    });
  } else {
    stage.say('Manipulation: appendSlide, prependSlide and removeSlide change the array and re-render the window.');
    stage.button('Append', { onClick: () => swiper.virtual.appendSlide(make()) });
    stage.button('Prepend', { onClick: () => swiper.virtual.prependSlide(make()) });
    stage.button('Append 3', { onClick: () => swiper.virtual.appendSlide([make(), make(), make()]) });
    stage.button('Remove active', { onClick: () => swiper.virtual.removeSlide(swiper.activeIndex) });
    stage.button('Remove all', { onClick: () => swiper.virtual.removeAllSlides() });
  }

  return stage.dispose;
};

export default mount;
