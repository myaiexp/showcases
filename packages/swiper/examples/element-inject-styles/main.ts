// Element injectStyles: CSS added inside the shadow DOM, reaching parts the page cannot style
import { register } from 'swiper/element/bundle';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

// Strings of CSS that run inside the element's shadow root, so they can use :host and its inner classes.
const INJECTED = [
  `.swiper-pagination-bullet { width: 22px; height: 6px; border-radius: 3px; }
   .swiper-pagination-bullet-active { width: 36px; background: #ffb454; }`,
  `:host(.warm) .swiper-wrapper { filter: sepia(0.7) saturate(1.5); }`,
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The bullets are inside the shadow DOM: only injected CSS can restyle them.' });
  register();

  let inject = true;
  let warm = false;

  const build = (): void => {
    const slides = range(6).map((i) =>
      h('swiper-slide', { style: `--c:${scene(i).tint}` }, [h('b', String(i + 1)), h('span', scene(i).title)]),
    );
    // init="false": injectStyles is a property, and must be set before the slider initialises.
    const container = h('swiper-container', { init: 'false', pagination: true, 'pagination-clickable': true, 'grab-cursor': true, loop: true }, slides);
    if (warm) container.classList.add('warm');
    if (inject) Object.assign(container, { injectStyles: INJECTED });
    stage.root.replaceChildren(container);
    container.initialize();
    stage.info(`injectStyles: ${inject ? `${INJECTED.length} strings` : '(none)'}  ·  host class "warm": ${warm}\n${inject ? INJECTED.join('\n') : ''}`);
    if (stage.preview) stage.every(1700, () => container.swiper.slideNext());
  };
  build();

  if (stage.preview) {
    stage.say('injectStyles: [css] reaches the shadow DOM');
  } else {
    stage.say('injectStyles: strings of CSS are added to the shadow root next to Swiper\'s own.');
    stage.toggle('injectStyles', { checked: inject, onChange: (v) => { inject = v; build(); } });
    stage.toggle('host class "warm"', { checked: warm, onChange: (v) => { warm = v; build(); } });
  }

  return stage.dispose;
};

export default mount;
