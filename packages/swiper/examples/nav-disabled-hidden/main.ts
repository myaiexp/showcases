// Custom disabledClass and hiddenClass, plus hideOnClick
import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Click the picture (not an arrow) to hide or show the arrows when hideOnClick is on." });
  const swiperEl = h('div.swiper', [
    h('div.swiper-wrapper', range(5).map(slide)),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation],
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
        disabledClass: 'arrow-off',
        hiddenClass: 'arrow-hidden',
        hideOnClick: true,
      },
    }),
  );

  let hidden = false;
  const report = (): void =>
    stage.info(
      `prev classes: ${swiper.navigation.prevEl.className}\nnext classes: ${swiper.navigation.nextEl.className}`,
    );
  swiper.on('navigationHide', () => ((hidden = true), report()));
  swiper.on('navigationShow', () => ((hidden = false), report()));
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('hideOnClick: true, hiddenClass');
    // A synthetic click on the slider itself, which is what hideOnClick listens for.
    stage.every(1400, (i) => {
      if (i % 3 === 2) swiperEl.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      else if (hidden) swiperEl.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      else if (swiper.isEnd) swiper.slideTo(0);
      else swiper.slideNext();
    });
  } else {
    stage.say('Arrows dim at the ends (arrow-off) and fade out on a click of the picture (arrow-hidden).');
    stage.toggle('hideOnClick', {
      checked: true,
      onChange: (on) => {
        Object.assign(swiper.params.navigation as object, { hideOnClick: on });
      },
    });
  }

  return stage.dispose;
};

export default mount;
