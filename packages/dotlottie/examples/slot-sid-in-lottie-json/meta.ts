// dotlottie example: Declaring slots in the Lottie JSON itself
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Declaring slots in the Lottie JSON itself',
  summary:
    'A property becomes a slot with `sid` on it. An optional top-level `slots` object holds the slot\'s value, and when it is present it wins over the value written inline. The same file is played twice, with and without that object.',
  section: 'Slots',
  tags: ['sid', 'slots', 'Lottie JSON', 'getSlotIds'],
  docs: [
    'repo/docs/helpers.md',
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/slots-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
