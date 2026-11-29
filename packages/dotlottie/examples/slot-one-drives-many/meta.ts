// dotlottie example: One slot, several properties
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One slot, several properties',
  summary:
    'Give the same `sid` to several properties, even on different layers and of different shapes, and one `setColorSlot` recolours all of them. The animation here exposes a single `brand` slot that a circle\'s fill, a star\'s fill, a square\'s stroke and a ring\'s fill all share.',
  section: 'Slots',
  tags: ['sid', 'setColorSlot', 'getSlotIds', 'shared slot'],
  docs: [
    'repo/docs/helpers.md',
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/slots-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
