// Element JSON Attributes: object parameters written as JSON strings in attributes
import { register } from 'swiper/element/bundle';
import type { Mount } from '@/types.ts';
import { scene } from '../../shared/art.ts';
import { h, range } from '../../shared/dom.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

type Preset = 'breakpoints' | 'coverflow';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each attribute holds JSON: the element parses any value with braces and quotes.' });
  register();

  // Values containing { } and " are parsed with JSON.parse; plain numbers and true/false become numbers and booleans.
  const presets: Record<Preset, Record<string, string>> = {
    breakpoints: {
      'slides-per-view': '1',
      'space-between': '10',
      'breakpoints-base': 'container',
      breakpoints: JSON.stringify({ 420: { slidesPerView: 2 }, 620: { slidesPerView: 3 } }),
      pagination: JSON.stringify({ clickable: true, type: 'bullets' }),
      autoplay: JSON.stringify({ delay: 2200, disableOnInteraction: false }),
    },
    coverflow: {
      effect: 'coverflow',
      'centered-slides': 'true',
      'slides-per-view': '2',
      'coverflow-effect': JSON.stringify({ rotate: 35, depth: 140, stretch: 0, slideShadows: false }),
      pagination: JSON.stringify({ clickable: true, dynamicBullets: true }),
      autoplay: JSON.stringify({ delay: 2200, disableOnInteraction: false }),
    },
  };
  let preset: Preset = stage.preview ? 'coverflow' : 'breakpoints';

  const build = (): void => {
    const slides = range(8).map((i) =>
      h('swiper-slide', { style: `--c:${scene(i).tint}` }, [h('b', String(i + 1)), h('span', scene(i).title)]),
    );
    const attrs = { loop: 'true', 'grab-cursor': 'true', ...presets[preset] };
    const container = h('swiper-container', attrs, slides);
    stage.root.replaceChildren(container);
    const p = container.swiper.params;
    stage.info(
      Object.entries(presets[preset]).map(([k, v]) => `${k}='${v}'`).join('\n') +
        `\n→ params.pagination: ${JSON.stringify(p.pagination)}\n→ params.autoplay: ${JSON.stringify(p.autoplay)}`,
    );
  };
  build();

  if (stage.preview) {
    stage.say(`coverflow-effect='{"rotate":35,"depth":140}'`);
  } else {
    stage.say('JSON attributes: one attribute carries a whole parameter object.');
    stage.select<Preset>('preset', {
      options: [{ value: 'breakpoints', label: 'breakpoints + pagination' }, { value: 'coverflow', label: 'coverflow-effect' }],
      value: preset,
      onChange: (v) => { preset = v; build(); },
    });
  }

  return stage.dispose;
};

export default mount;
