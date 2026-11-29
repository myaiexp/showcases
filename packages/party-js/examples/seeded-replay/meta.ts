// party-js example: Seeded replay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Seeded replay",
  summary:
    "Two effects with the same seed and options draw identical bursts side by side. The simulation advances in fixed 1/120 s steps, so frame rate does not change the result.",
  section: "How effects work",
  tags: ['createEffect', 'seed', 'cone', 'pick'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
    'repo/docs/src/content/docs/concepts/samplers.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
