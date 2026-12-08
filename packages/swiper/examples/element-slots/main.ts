// Element Slots: container-start and container-end slots, and slide-N slots for slide content
import { register } from 'swiper/element/bundle';
import type { Mount } from '@/types.ts';
import { picture, scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slots put your own elements before or after the slides, or inside slides the element creates.' });
  register();

  let slideSlots = true;
  const content = (i: number): HTMLElement =>
    h('div.slide-content', [h('img', { src: picture(i, 360, 220), alt: '' }), h('div.title', scene(i).title)]);

  const build = (): void => {
    const slides = slideSlots
      ? // slot="slide-N": the element creates the <swiper-slide> and puts this content in it.
        range(5).map((i) => Object.assign(content(i), { slot: `slide-${i}` }))
      : range(5).map((i) => h('swiper-slide', [content(i)]));
    // No loop: looping clones slides, and a slotted element can only sit in one slot.
    const container = h('swiper-container', { 'grab-cursor': true, rewind: true, 'autoplay-delay': stage.preview ? 1600 : 3000 }, [
      h('div.bar.top', { slot: 'container-start' }, 'slot="container-start"'),
      ...slides,
      h('div.bar.bottom', { slot: 'container-end' }, 'slot="container-end"'),
    ]);
    stage.root.replaceChildren(container);
    const swiper = container.swiper;
    stage.info(`slides in the shadow DOM: ${swiper.slides.length}  ·  mode: ${slideSlots ? 'slot="slide-N" content' : '<swiper-slide> children'}`);
  };
  build();

  if (stage.preview) {
    stage.say('slot="container-start" · "slide-0"');
  } else {
    stage.say('Slots: container-start and container-end frame the wrapper; slide-N slots fill generated slides.');
    stage.toggle('slide-N slots', { checked: slideSlots, onChange: (v) => { slideSlots = v; build(); } });
  }

  return stage.dispose;
};

export default mount;
