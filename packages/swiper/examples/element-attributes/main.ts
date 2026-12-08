// Element Attributes: register() and a <swiper-container> configured with kebab-case attributes
import { register } from 'swiper/element/bundle';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every Swiper parameter is an attribute: slides-per-view, and object params as key-subkey.' });
  // Defines <swiper-container> and <swiper-slide> page-wide; calling it again is harmless.
  register();

  let loop = true;
  const build = (): void => {
    const slides = range(7).map((i) =>
      h('swiper-slide', { style: `--c:${scene(i).tint}` }, [h('b', String(i + 1)), h('span', scene(i).title)]),
    );
    const container = h(
      'swiper-container',
      {
        'slides-per-view': stage.preview ? 1.4 : 2.4,
        'space-between': 12,
        speed: 500,
        loop,
        'grab-cursor': true,
        'centered-slides': true,
        navigation: !stage.preview,
        pagination: true,
        'pagination-clickable': true,
        'autoplay-delay': stage.preview ? 1600 : 2800,
        'autoplay-disable-on-interaction': 'false',
      },
      slides,
    );
    stage.root.replaceChildren(container);
    // The element is connected now, so it has already initialised itself from its attributes.
    const attrs = [...container.attributes].map((a) => `  ${a.name}="${a.value}"`).join('\n');
    stage.info(`<swiper-container\n${attrs}\n>\nswiper.params.slidesPerView: ${container.swiper.params.slidesPerView}  ·  loop: ${container.swiper.params.loop}`);
  };
  build();

  stage.say(stage.preview ? 'slides-per-view="1.4" loop pagination' : 'Attributes: the element reads them once, on connect, and builds the slider in its shadow DOM.');
  stage.toggle('loop', { checked: loop, onChange: (v) => { loop = v; build(); } });

  return stage.dispose;
};

export default mount;
