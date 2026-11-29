// dotlottie example: setSlots: several slots in one call
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'setSlots: several slots in one call',
  summary:
    '`setSlots({ id: { p: property } })` applies many slots at once, each written the way Lottie writes a property (`{ a: 0, k: value }` under `p`). The plain values shown in the docs, such as `{ primaryColor: [1, 0, 0, 1] }`, are silently ignored by 0.83.2.',
  section: 'Slots',
  tags: ['setSlots', 'slots', 'Lottie property'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/slots-md.md',
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'repo/docs/helpers.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
