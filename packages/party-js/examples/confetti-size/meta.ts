// party-js example: Confetti size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Confetti size",
  summary:
    "A slider sets the size of the pieces in pixels. size is sampled for each piece, so a range() gives a mix of big and small.",
  section: "Confetti",
  tags: ['confetti', 'size', 'range'],
  docs: [
    'repo/docs/src/content/docs/effects/confetti.mdx',
    'repo/src/effects/confetti.ts',
    'repo/docs/src/content/docs/migrating-from-v2.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
