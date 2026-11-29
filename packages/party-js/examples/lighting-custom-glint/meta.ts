// party-js example: Custom lighting: glint
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom lighting: glint',
  summary:
    'A LightingFn dims tilted gold squares and flashes them white when they face the light, using the coefficient to the power of 16 to keep the flash short.',
  section: 'Colors and lighting',
  tags: ['LightingFn', 'lighting', 'Color'],
  docs: [
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/src/render/lighting.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
