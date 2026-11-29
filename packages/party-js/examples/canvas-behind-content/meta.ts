// party-js example: Canvas behind content
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Canvas behind content",
  summary:
    "The stage places its canvas under an opaque card. Confetti starts hidden behind the card and appears around it, because an effect draws on whatever canvas it is given.",
  section: "How effects work",
  tags: ['confetti', 'canvas'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
