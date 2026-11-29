// party-js example: A material with a different back
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A material with a different back',
  summary:
    'A LightingFn reads the sign of the coefficient: the front of each turning square is pink, its back darker and with a and b flipped, which the default lighting would never do.',
  section: 'Colors and lighting',
  tags: ['LightingFn', 'lighting', 'Color'],
  docs: [
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/src/render/lighting.ts',
    'repo/src/render/drawCommand.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
