// party-js example: Colour opacity and fade
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour opacity and fade',
  summary:
    'fade() works relative to the sampled colour: a hex colour with 80 alpha digits fades in to half opacity, not to opaque like the plain colour beside it.',
  section: 'Colors and lighting',
  tags: ['color', 'fade'],
  docs: [
    'repo/docs/src/content/docs/concepts/colors-lighting.mdx',
    'repo/src/behavior/fade.ts',
    'repo/src/behavior/envelope.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
