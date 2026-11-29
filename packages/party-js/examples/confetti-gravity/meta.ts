// party-js example: Confetti gravity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Confetti gravity",
  summary:
    "A slider sets gravity in px/s squared, sampled once per burst. At 0 the pieces only drift out and hang; high values pull them down fast.",
  section: "Confetti",
  tags: ['confetti', 'gravity'],
  docs: [
    'repo/docs/src/content/docs/effects/confetti.mdx',
    'repo/src/effects/confetti.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
