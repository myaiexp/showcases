// party-js example: lighting: null
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'lighting: null',
  summary:
    'Two rows of turning squares: the default lighting shades them as they turn, lighting: null draws them in exactly their own colour so only their width changes.',
  section: 'Colors and lighting',
  tags: ['lighting', 'createEffect'],
  docs: [
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/src/render/lighting.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
