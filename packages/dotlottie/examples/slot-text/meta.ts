// dotlottie example: setTextSlot and partial updates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'setTextSlot and partial updates',
  summary:
    '`setTextSlot(id, doc)` changes a text layer\'s document. Only the fields you pass change: `{ t }` swaps the words and keeps the font, size and colour, and `{ fc }` recolours without touching the words. Font names must be registered with `DotLottie.registerFont`.',
  section: 'Slots',
  tags: ['setTextSlot', 'TextDocument', 'registerFont', 'partial update'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/slots-md.md',
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
