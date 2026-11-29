// party-js example: randomHue lightness and chroma
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'randomHue lightness and chroma',
  summary:
    'Bursts of randomHue({ l, c }) colours: every hue at the same lightness and intensity. Sliders move l and c, and high chroma shows the clipping the docs mention.',
  section: 'Colors and lighting',
  tags: ['randomHue', 'RandomHueOptions'],
  docs: [
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/src/samplers/color.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
