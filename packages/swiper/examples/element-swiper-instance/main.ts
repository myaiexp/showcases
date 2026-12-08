// Element Swiper Instance: the .swiper property of <swiper-container> is the full Swiper API
import { register } from 'swiper/element/bundle';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The buttons call methods on element.swiper, the same instance new Swiper() returns.' });
  register();

  const slides = range(8).map((i) =>
    h('swiper-slide', { style: `--c:${scene(i).tint}` }, [h('b', String(i + 1)), h('span', scene(i).title)]),
  );
  const container = h('swiper-container', { 'slides-per-view': stage.preview ? 1.5 : 2.5, 'space-between': 12, 'centered-slides': true, 'grab-cursor': true, pagination: true }, slides);
  stage.root.append(container);

  const swiper = container.swiper;
  const show = (): void => {
    stage.info(`activeIndex: ${swiper.activeIndex}  ·  progress: ${swiper.progress.toFixed(2)}  ·  isBeginning: ${swiper.isBeginning}  ·  isEnd: ${swiper.isEnd}\nsize: ${swiper.size}px  ·  snapGrid: ${swiper.snapGrid.length} snaps  ·  translate: ${Math.round(swiper.translate)}px`);
  };
  container.addEventListener('swiperprogress', show, { signal: stage.signal });
  container.addEventListener('swiperslidechange', show, { signal: stage.signal });
  show();

  if (stage.preview) {
    stage.say('element.swiper.slideNext()');
    stage.every(1600, () => (swiper.isEnd ? swiper.slideTo(0) : container.swiper.slideNext()));
  } else {
    stage.say('Instance: element.swiper exposes every Swiper method and property.');
    stage.button('slideNext()', { onClick: () => swiper.slideNext() });
    stage.button('slidePrev()', { onClick: () => swiper.slidePrev() });
    stage.button('slideTo(5, 900)', { onClick: () => swiper.slideTo(5, 900) });
    stage.button('slideTo(0, 0)', { onClick: () => swiper.slideTo(0, 0) });
    stage.button('changeDirection()', { onClick: () => swiper.changeDirection() });
  }

  return stage.dispose;
};

export default mount;
