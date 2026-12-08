// Destroy and Rebuild: destroy() frees the slider and, with cleanStyles, its inline styles
import Swiper from 'swiper';
import 'swiper/css';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, padding: 16, hint: 'Destroy it: the slides fall back to plain blocks. Rebuild brings the slider back.' });

  // The colour sits on a child: destroy(true, true) strips each slide's own style attribute.
  const swiperEl = h('div.swiper', [
    h(
      'div.swiper-wrapper',
      range(6).map((i) => h('div.swiper-slide', [h('div.tile', { style: `background:${scene(i + 3).tint}` }, `${i + 1}`)])),
    ),
  ]);
  stage.root.append(swiperEl);

  let swiper: Swiper | null = null;
  const build = (): void => {
    if (swiper && !swiper.destroyed) return;
    swiper = stage.own(new Swiper(swiperEl, { slidesPerView: 2.5, spaceBetween: 12 }));
    stage.info(`new Swiper()  ·  classes: ${swiperEl.className}`);
  };
  const destroy = (): void => {
    if (!swiper || swiper.destroyed) return;
    // deleteInstance: true drops the instance's references; cleanStyles: true strips what it set.
    swiper.destroy(true, true);
    stage.info(`destroy(true, true)  ·  classes: ${swiperEl.className}  ·  slide style: "${swiperEl.querySelector('.swiper-slide')!.getAttribute('style')}"`);
  };
  build();

  if (stage.preview) {
    stage.every(1200, (i) => {
      if (i % 4 === 2) destroy();
      else if (i % 4 === 3) build();
      else swiper?.slideNext();
      stage.say(swiper?.destroyed ? 'swiper.destroy(true, true)' : 'new Swiper(el)');
    });
  } else {
    stage.say('destroy() detaches every listener; cleanStyles removes inline sizes and classes.');
    stage.button('destroy(true, true)', { onClick: destroy });
    stage.button('new Swiper()', { onClick: build });
  }

  return stage.dispose;
};

export default mount;
