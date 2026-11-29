// party-js example: Gradient through Oklch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gradient through Oklch',
  summary:
    'Three rows of dots take random positions along a gradient. Colours blend in Oklch, so red to blue passes through the hues between instead of a dull grey.',
  section: 'Colors and lighting',
  tags: ['gradient', 'Color'],
  docs: [
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/src/color/gradient.ts',
    'repo/src/color/oklch.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
