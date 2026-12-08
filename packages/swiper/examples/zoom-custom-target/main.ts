// Zoom a non-image element, with a per-slide maximum
import Swiper from 'swiper';
import { Zoom } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/zoom';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const poster = (): HTMLElement =>
  h('div.swiper-zoom-target.poster', [
    h('b', 'Midsummer Fair'),
    h('span', 'Saturday, all day'),
    h('small', 'Free entry. Bring a jacket for the evening.'),
  ]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Double-click each slide: the picture zooms to 2x, the poster to 4x and the last picture to 5x." });
  const swiperEl = h('div.swiper', [
    h('div.swiper-wrapper', [
      h('div.swiper-slide', [h('div.swiper-zoom-container', { 'data-swiper-zoom': 2 }, [h('img', { src: picture(0), alt: scene(0).title })])]),
      h('div.swiper-slide', [h('div.swiper-zoom-container', { 'data-swiper-zoom': 4 }, [poster()])]),
      h('div.swiper-slide', [h('div.swiper-zoom-container', { 'data-swiper-zoom': 5 }, [h('img', { src: picture(6), alt: scene(6).title })])]),
    ]),
  ]);
  stage.root.append(swiperEl);

  const swiper = stage.own(new Swiper(swiperEl, { modules: [Zoom], zoom: { maxRatio: 3 } }));

  swiper.on('zoomChange', (_s, scale, imageEl) => stage.info(`zoomChange → ${scale.toFixed(2)} on <${imageEl.tagName.toLowerCase()}${imageEl.className ? `.${imageEl.className.split(' ')[0]}` : ''}>`));
  stage.info('zoomChange(swiper, scale, imageEl, slideEl) fires on each zoom');

  if (stage.preview) {
    stage.say('swiper-zoom-target · data-swiper-zoom="4"');
    stage.every(1700, (i) => {
      if (swiper.zoom.scale > 1) swiper.zoom.out();
      else if (i % 4 === 3) swiper.slideTo((swiper.activeIndex + 1) % 3);
      else swiper.zoom.in(9);
    });
  } else {
    stage.say('The ratio on the container beats maxRatio; 9 in the buttons shows each slide stopping at its own limit.');
    stage.button('zoom.in(9)', { onClick: () => swiper.zoom.in(9) });
    stage.button('zoom.out()', { onClick: () => swiper.zoom.out() });
  }

  return stage.dispose;
};

export default mount;
