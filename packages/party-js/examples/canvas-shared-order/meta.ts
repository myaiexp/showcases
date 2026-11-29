// party-js example: Shared canvas draw order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Shared canvas draw order",
  summary:
    "Two big discs on one canvas. One button starts red then blue, the other blue then red; the effect started last is drawn on top.",
  section: "How effects work",
  tags: ['createEffect', 'canvas', 'fade'],
  docs: [
    'repo/docs/src/content/docs/concepts/effects.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
