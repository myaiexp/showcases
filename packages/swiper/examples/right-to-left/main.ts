// Right to Left: dir="rtl" on the container mirrors the slider for RTL languages
import Swiper from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const WORDS = ['واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, hint: 'The first slide is on the right; next goes left.' });

  // Swiper reads the dir attribute on its container (or an ancestor) at init.
  const swiperEl = h('div.swiper', { dir: 'rtl' }, [
    h(
      'div.swiper-wrapper',
      range(6).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, [WORDS[i]!, h('small', `${i + 1}`)])),
    ),
    h('div.swiper-pagination'),
    h('div.swiper-button-prev'),
    h('div.swiper-button-next'),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Navigation, Pagination],
      slidesPerView: 2.2,
      spaceBetween: 10,
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    }),
  );
  const report = (): void => stage.info(`rtlTranslate: ${swiper.rtlTranslate}  ·  translate: ${Math.round(swiper.translate)}  ·  activeIndex: ${swiper.activeIndex}`);
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.every(1300, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
    stage.say('dir="rtl"');
  } else {
    stage.say('With dir="rtl" the slides run right to left.');
    stage.button('changeLanguageDirection()', {
      onClick: () => {
        swiper.changeLanguageDirection(swiper.rtlTranslate ? 'ltr' : 'rtl');
        report();
      },
    });
  }

  return stage.dispose;
};

export default mount;
