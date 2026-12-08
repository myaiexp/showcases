// Manual Init: create with init: false, attach handlers, then call init() yourself
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, padding: 16, hint: 'Nothing is laid out until init() runs.' });

  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(5).map((i) => h('div.swiper-slide', { style: `background:${scene(i + 7).tint}` }, `${i + 1}`)),
    ),
  ]);
  stage.root.append(swiperEl);

  const log: string[] = [];
  const note = (line: string): void => {
    log.push(line);
    stage.info(log.join('\n'));
  };

  // init: false builds the instance but leaves the DOM untouched.
  const swiper = stage.own(new Swiper(swiperEl, { init: false, slidesPerView: 2, spaceBetween: 10 }));
  note(`new Swiper(el, { init: false })  ·  initialized: ${swiper.initialized}`);
  // Handlers attached now still see the init events.
  swiper.on('beforeInit', () => note('beforeInit'));
  swiper.on('init', () => note('init'));
  swiper.on('afterInit', () => note(`afterInit  ·  slides laid out: ${swiper.slidesGrid.length}`));

  const start = (): void => {
    if (!swiper.initialized) swiper.init();
  };

  if (stage.preview) {
    stage.say('init: false … init()');
    stage.after(1300, () => {
      start();
      stage.every(1200, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
    });
  } else {
    stage.say('The slider waits until you call init().');
    stage.button('swiper.init()', { onClick: start });
  }

  return stage.dispose;
};

export default mount;
