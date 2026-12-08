// Roles and labels for the container and every slide
import Swiper from 'swiper';
import { A11y, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const slide = (i: number): HTMLElement =>
  h('div.swiper-slide', [h('img', { src: picture(i), alt: scene(i).title }), h('span.cap', scene(i).title)]);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "Slide around: the panel shows the attributes of the active slide." });
  const readout = h('div.sr', '');
  const swiperEl = h('div.swiper', [h('div.swiper-wrapper', range(6).map(slide)), h('div.swiper-pagination')]);
  stage.root.append(swiperEl, readout);

  const swiper = stage.own(
    new Swiper(swiperEl, {
      modules: [A11y, Pagination],
      pagination: { el: '.swiper-pagination', clickable: true },
      a11y: {
        containerMessage: 'Landscape pictures',
        containerRoleDescriptionMessage: 'carousel',
        itemRoleDescriptionMessage: 'picture',
        slideLabelMessage: 'Picture {{index}} of {{slidesLength}}',
      },
    }),
  );

  const report = (): void => {
    const slideEl = swiper.slides[swiper.activeIndex]!;
    readout.textContent = `${slideEl.getAttribute('aria-roledescription')}: ${slideEl.getAttribute('aria-label')}`;
    stage.info(
      `container: role="${swiperEl.getAttribute('role')}" aria-roledescription="${swiperEl.getAttribute('aria-roledescription')}" aria-label="${swiperEl.getAttribute('aria-label')}"\nactive slide: role="${slideEl.getAttribute('role')}" aria-roledescription="${slideEl.getAttribute('aria-roledescription')}" aria-label="${slideEl.getAttribute('aria-label')}"`,
    );
  };
  swiper.on('slideChange', report);
  report();

  if (stage.preview) {
    stage.say('a11y: { slideLabelMessage }');
    stage.every(1400, () => (swiper.isEnd ? swiper.slideTo(0) : swiper.slideNext()));
  } else {
    stage.say('The labels never show on screen; they are what assistive technology reads for each slide.');
    stage.button('Next', { onClick: () => swiper.slideNext() });
    stage.button('Previous', { onClick: () => swiper.slidePrev() });
  }

  return stage.dispose;
};

export default mount;
