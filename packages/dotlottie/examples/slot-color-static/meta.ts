// dotlottie example: setColorSlot with a static colour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'setColorSlot with a static colour',
  summary:
    '`setColorSlot(id, [r, g, b, a])` recolours every property that carries the slot id, immediately, with channels in 0 to 1. It returns true when the slot exists and is a colour.',
  section: 'Slots',
  tags: ['setColorSlot', 'getSlot', 'color slot'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/slots-md.md',
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
