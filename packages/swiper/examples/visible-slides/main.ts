// Visible Slides: watchSlidesProgress marks visible and fully visible slides with classes
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, padding: 16, hint: 'Drag slowly: slides light up as they enter, and get a ring when fully in view.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(10).map((i) => h('div.swiper-slide', { style: `background:${scene(i).tint}` }, `${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, { slidesPerView: 2.6, spaceBetween: 10, watchSlidesProgress: true, speed: 900 }),
  );
  // swiper-slide-visible: any part in view; swiper-slide-fully-visible: all of it.
  const report = (): void => {
    const visible = swiper.slides.filter((s) => s.classList.contains('swiper-slide-visible')).map((s) => swiper.slides.indexOf(s) + 1);
    const full = swiper.slides.filter((s) => s.classList.contains('swiper-slide-fully-visible')).map((s) => swiper.slides.indexOf(s) + 1);
    stage.info(`visible: [${visible.join(', ')}]  ·  fully visible: [${full.join(', ')}]`);
  };
  swiper.on('progress', report);
  report();

  if (stage.preview) {
    let up = true;
    stage.every(1300, () => {
      if (swiper.isEnd) up = false;
      if (swiper.isBeginning) up = true;
      swiper.setProgress(Math.min(1, Math.max(0, swiper.progress + (up ? 0.17 : -0.17))), 900);
    });
    stage.say('watchSlidesProgress: true');
  } else {
    stage.say('Slides out of view are dimmed with plain CSS on the classes Swiper adds.');
  }

  return stage.dispose;
};

export default mount;
