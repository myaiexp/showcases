// Lazy Preloader Colors: white, black and custom-coloured preloaders
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Four slides, four spinners. Drag between them while they wait." });
  const VARIANTS = [
    { name: 'default', cls: '', bg: '#1a1f2a', color: '' },
    { name: 'white', cls: '.swiper-lazy-preloader-white', bg: '#2a3040', color: '' },
    { name: 'black', cls: '.swiper-lazy-preloader-black', bg: '#e8ebf2', color: '' },
    { name: '--swiper-preloader-color', cls: '', bg: '#1a1f2a', color: '#ff7a9a' },
  ];
  const slide = (i: number): HTMLElement => {
    const v = VARIANTS[i]!;
    const img = h('img', { loading: 'lazy', alt: scene(i).title });
    stage.after(stage.preview ? 5200 : 6000, () => {
      img.src = picture(i);
    });
    const spinner = h(`div.swiper-lazy-preloader${v.cls}` as 'div');
    if (v.color) spinner.style.setProperty('--swiper-preloader-color', v.color);
    return h('div.swiper-slide', { style: `background:${v.bg}` }, [img, spinner, h('span.cap', v.name)]);
  };

  const swiperEl = h('div.swiper', [h('div.swiper-wrapper')]);
  stage.root.append(swiperEl);

  const create = (): Swiper => {
    swiperEl.querySelector('.swiper-wrapper')!.replaceChildren(...range(VARIANTS.length).map((i) => slide(i)));
    const sw = stage.own(new Swiper(swiperEl, { slidesPerView: stage.preview ? 2 : 3, spaceBetween: 10 }));
    sw.el.addEventListener('load', () => stage.info(`a picture loaded; preloaders left: ${swiperEl.querySelectorAll('.swiper-lazy-preloader').length}`), {
      capture: true,
      signal: stage.signal,
    });
    stage.info(`preloaders showing: ${swiperEl.querySelectorAll('.swiper-lazy-preloader').length}`);
    return sw;
  };
  let swiper = create();

  if (stage.preview) {
    stage.say('swiper-lazy-preloader-white / -black');
    stage.play(async () => {
      for (;;) {
        await stage.wait(7000);
        swiper.destroy(true, true);
        swiper = create();
      }
    });
  } else {
    stage.say('White for dark slides, black for light ones, or set --swiper-preloader-color yourself.');
    stage.button('Reload the pictures', {
      onClick: () => {
        swiper.destroy(true, true);
        swiper = create();
      },
    });
  }

  return stage.dispose;
};

export default mount;
