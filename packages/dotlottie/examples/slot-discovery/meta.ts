// dotlottie example: Discovering a file's slots
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Discovering a file\'s slots',
  summary:
    '`getSlotIds()` lists every slot after load, `getSlotType(id)` names its kind (color, scalar, vector, gradient, bezier_path, text), `getSlot(id)` reads one value and `getSlots()` all of them. Position slots report as `vector`.',
  section: 'Slots',
  tags: ['getSlotIds', 'getSlotType', 'getSlot', 'getSlots'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/slots-md.md',
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
