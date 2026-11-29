// party-js example: Sparkles size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sparkles size",
  summary:
    "A slider sets the size of the largest sparkles. Each sparkle is scaled by a random factor from 0.2 to 1, with small ones far likelier, so a few big sparkles stand out.",
  section: "Sparkles",
  tags: ['sparkles', 'size'],
  docs: [
    'repo/docs/src/content/docs/effects/sparkles.mdx',
    'repo/src/effects/sparkles.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
