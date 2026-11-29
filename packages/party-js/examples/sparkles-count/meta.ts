// party-js example: Sparkles count
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sparkles count",
  summary:
    "A slider sets the total number of sparkles, which sparkles() splits into four bursts 0.1 s apart so they do not all appear at once.",
  section: "Sparkles",
  tags: ['sparkles', 'count'],
  docs: [
    'repo/docs/src/content/docs/effects/sparkles.mdx',
    'repo/src/effects/sparkles.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
