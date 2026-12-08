// Element Props Initialize: init="false", Object.assign the params, then initialize()
import { register } from 'swiper/element/bundle';
import type { Swiper } from 'swiper/types';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Resize the box: breakpointsBase "container" picks slidesPerView from its width, not the window.' });
  register();

  const slides = range(9).map((i) =>
    h('swiper-slide', { style: `--c:${scene(i).tint}` }, [h('b', String(i + 1)), h('span', scene(i).title)]),
  );
  // init="false" keeps the element from starting itself, so complex params can go on as properties.
  const container = h('swiper-container', { init: 'false' }, slides);
  const box = h('div.box', [container]);
  stage.root.append(box);

  const show = (swiper: Swiper): void => {
    const bp = swiper.currentBreakpoint || '(none)';
    stage.info(`box width: ${Math.round(box.clientWidth)}px  ·  currentBreakpoint: ${bp}  ·  slidesPerView: ${swiper.params.slidesPerView}`);
  };

  // Object params (breakpoints, on) can't be written as attributes, so they are set as properties.
  Object.assign(container, {
    slidesPerView: 1,
    spaceBetween: 10,
    grabCursor: true,
    rewind: stage.preview,
    breakpointsBase: 'container',
    breakpoints: { 420: { slidesPerView: 2 }, 600: { slidesPerView: 3 } },
    pagination: { clickable: true },
    on: {
      init: show,
      breakpoint: show,
      resize: show,
    },
  });
  container.initialize();

  if (stage.preview) {
    stage.say('init="false" + Object.assign(el, params)');
    stage.every(1800, () => container.swiper.slideNext());
  } else {
    stage.say('Props: assign params to the element, then call initialize() to start the slider.');
    stage.slider('box width', {
      min: 240, max: 760, step: 10, value: 760,
      format: (v) => `${v}px`,
      onInput: (v) => { box.style.width = `${v}px`; },
    });
  }

  return stage.dispose;
};

export default mount;
