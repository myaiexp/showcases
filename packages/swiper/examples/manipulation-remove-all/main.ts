// RemoveAllSlides empties the slider, then appendSlide refills it
import Swiper from 'swiper';
import { Manipulation } from 'swiper/modules';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

let made = 0;
const mk = (): HTMLElement => {
  made += 1;
  return h('div.swiper-slide', [h('img', { src: picture(made), alt: '' }), h('b.num', `${made}`)]);
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Press Clear, then Load a new set: the slider stays alive throughout." });
  made = 0;
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(5).map(mk))]);
  const empty = h('div.empty', 'No slides');
  stage.root.append(swiperEl, empty);
  empty.hidden = true;

  const swiper = stage.own(new Swiper(swiperEl, { modules: [Manipulation], slidesPerView: stage.preview ? 2 : 3, spaceBetween: 10 }));

  const report = (): void => {
    empty.hidden = swiper.slides.length > 0;
    stage.info(`slides: ${swiper.slides.length}  ·  activeIndex: ${swiper.activeIndex}`);
  };
  swiper.on('slideChange', report);
  report();
  const clear = (): void => {
    swiper.removeAllSlides();
    report();
  };
  const load = (): void => {
    swiper.appendSlide(range(5).map(mk));
    swiper.slideTo(0, 0);
    report();
  };

  if (stage.preview) {
    stage.play(async () => {
      for (;;) {
        stage.say('removeAllSlides()');
        await stage.wait(1800);
        clear();
        await stage.wait(1400);
        stage.say('appendSlide([…])');
        load();
        await stage.wait(2200);
      }
    });
  } else {
    stage.say('Clearing leaves the Swiper instance intact; new slides can be appended straight away.');
    stage.button('removeAllSlides()', { onClick: clear });
    stage.button('Load a new set', { onClick: load });
  }

  return stage.dispose;
};

export default mount;
