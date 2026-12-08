// number-flow example: Animated Toggle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Animated Toggle',
  summary:
    "Flips the animated property: with animated = true update() spins digits, with animated = false the same call jumps to the new value; the card alternates between the two.",
  section: 'Animated',
  tags: ['animated', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
