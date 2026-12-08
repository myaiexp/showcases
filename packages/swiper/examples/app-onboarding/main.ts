// App Onboarding: welcome screens whose button turns into "Get started" on the last one
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { h } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const SCREENS = [
  { icon: '✦', title: 'Plan your trips', text: 'Save places, sketch routes and keep every booking in one spot.', color: '#7aa2ff' },
  { icon: '⛰', title: 'Go offline', text: 'Maps and notes stay on your phone, even far from a signal.', color: '#5fd39b' },
  { icon: '☼', title: 'Share the view', text: 'Send a day’s pictures to friends as one tidy album.', color: '#ffb35c' },
  { icon: '✓', title: 'You are set', text: 'That is all. Your first trip is one tap away.', color: '#e48bff' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, width: 320, hint: 'Swipe, tap a bullet, or use the button.' });

  const next = h('button.next', 'Next');
  const skip = h('button.skip', 'Skip');
  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      SCREENS.map((s) =>
        h('div.swiper-slide', [
          h('div.icon', { style: `color:${s.color};border-color:${s.color}` }, s.icon),
          h('h3', s.title),
          h('p', s.text),
        ]),
      ),
    ),
    h('div.swiper-pagination'),
  ]);
  stage.root.append(swiperEl, h('div.actions', [skip, next]));

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [Pagination],
      speed: 450,
      pagination: { el: '.swiper-pagination', clickable: true },
      on: {
        // isEnd flips on the last screen: the button changes its job and Skip goes away.
        slideChange(s) {
          next.textContent = s.isEnd ? 'Get started' : 'Next';
          next.classList.toggle('done', s.isEnd);
          skip.style.visibility = s.isEnd ? 'hidden' : 'visible';
          stage.info(`activeIndex: ${s.activeIndex}  ·  isBeginning: ${s.isBeginning}  ·  isEnd: ${s.isEnd}`);
        },
      },
    }),
  );
  stage.info(`activeIndex: 0  ·  isBeginning: true  ·  isEnd: false`);

  next.addEventListener('click', () => (swiper.isEnd ? swiper.slideTo(0, 700) : swiper.slideNext()), { signal: stage.signal });
  skip.addEventListener('click', () => swiper.slideTo(swiper.slides.length - 1), { signal: stage.signal });

  if (stage.preview) {
    stage.every(1500, () => (swiper.isEnd ? swiper.slideTo(0, 700) : swiper.slideNext()));
    stage.say('swiper.isEnd');
  } else {
    stage.say('The slideChange event reads isEnd to relabel the button on the last screen.');
  }

  return stage.dispose;
};

export default mount;
