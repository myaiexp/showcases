// dotlottie example: Animated colour slots with keyframes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Animated colour slots with keyframes',
  summary:
    'Pass an array of `{ t, s }` keyframes instead of a colour and the slot animates on the animation\'s own timeline. `h: 1` holds a value until the next key; `i` and `o` shape the easing.',
  section: 'Slots',
  tags: ['setColorSlot', 'keyframes', 'Keyframe', 'hold'],
  docs: [
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/core-concepts/slots-md.md',
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
