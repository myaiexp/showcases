// Custom Progress Effect: a hand-made transition from per-slide progress and setTransition
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { picture } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

/** watchSlidesProgress puts a `progress` number on each slide element: 0 active, ±1 a slide away. */
const progressOf = (slide: HTMLElement): number => (slide as HTMLElement & { progress: number }).progress;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Drag: each slide shrinks, turns and fades by its own progress.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(8).map((i) => h('div.swiper-slide', [h('img', { src: picture(i + 3, 400, 300), alt: '' }), h('span.p')])),
    ),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      slidesPerView: 2.2,
      centeredSlides: true,
      spaceBetween: 0,
      speed: 600,
      watchSlidesProgress: true,
      on: {
        // Runs on every position change, drags included: style each slide from its progress.
        progress(s) {
          for (const slide of s.slides) {
            const p = progressOf(slide);
            const a = Math.min(Math.abs(p), 2);
            const inner = slide.querySelector('img')!;
            inner.style.transform = `scale(${1 - a * 0.22}) rotateY(${p * -28}deg)`;
            inner.style.opacity = String(1 - a * 0.35);
            slide.querySelector('.p')!.textContent = p.toFixed(2);
          }
        },
        // Runs when a transition starts: give the styled children the same duration.
        setTransition(s, duration) {
          for (const slide of s.slides) slide.querySelector('img')!.style.transitionDuration = `${duration}ms`;
        },
      },
    }),
  );
  swiper.on('slideChange', (s) => stage.info(`activeIndex: ${s.activeIndex}  ·  each slide label is its slide.progress`));

  if (stage.preview) {
    stage.every(1300, () => (swiper.isEnd ? swiper.slideTo(0, 1200) : swiper.slideNext()));
    stage.say("on: { progress, setTransition }");
  } else {
    stage.say('No effect module: the progress and setTransition events do all of it.');
  }

  return stage.dispose;
};

export default mount;
