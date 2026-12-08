// Logo Marquee: an endless, steadily moving strip of names, built from loop and autoplay
import Swiper from 'swiper';
import { Autoplay, FreeMode } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/free-mode';
import type { Mount } from '@/types.ts';
import { h } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const NAMES = ['Northwind', 'Lumen', 'Aster & Co', 'Halcyon', 'Quarry', 'Verdant', 'Orbit', 'Kestrel', 'Tidewater', 'Basalt'];
const MARKS = ['◆', '●', '▲', '✦', '■', '⬢', '◐', '✕', '≋', '⬟'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, hint: 'Hover to pause. The strip never ends: loop recycles the slides.' });

  const row = (reverse: boolean): HTMLDivElement => {
    const swiperEl = h('div.swiper', [
      h(
        'div.swiper-wrapper',
        NAMES.map((name, i) => h('div.swiper-slide', [h('span.mark', MARKS[i]!), name])),
      ),
    ]);
    stage.root.append(swiperEl);
    stage.own(
      new Swiper(swiperEl, {
        modules: [Autoplay, FreeMode],
        // delay 0 starts the next transition the moment one ends; with a long speed
        // and a linear timing function (style.css) the strip glides at a constant pace.
        loop: true,
        slidesPerView: 'auto',
        spaceBetween: 18,
        speed: stage.preview ? 3000 : 4200,
        freeMode: { enabled: true, momentum: false },
        allowTouchMove: false,
        autoplay: { delay: 0, disableOnInteraction: false, pauseOnMouseEnter: true, reverseDirection: reverse },
      }),
    );
    return swiperEl;
  };
  row(false);
  row(true);

  stage.say(stage.preview ? 'autoplay: { delay: 0 }, loop: true' : 'Two loops with autoplay delay 0 and a slow linear speed; the second runs in reverseDirection.');
  stage.info("loop: true · slidesPerView: 'auto' · speed: 4200 · autoplay: { delay: 0 } · .swiper-wrapper { transition-timing-function: linear }");

  return stage.dispose;
};

export default mount;
