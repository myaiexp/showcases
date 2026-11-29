// dotlottie example: Keyframes and bezier easing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Keyframes and bezier easing',
  summary:
    'Three dots travel the same distance in the same time. Each keyframe carries an out handle `o` and the next one an in handle `i`; together they are a cubic bezier on time. Linear, ease in-out and a back-out curve whose handle leaves the 0 to 1 range overshoot.',
  section: 'Lottie JSON',
  tags: ['keyframes', 'o', 'i', 'bezier easing', 'Lottie JSON'],
  docs: [
    'repo/docs/properties.md',
    'repo/docs/values.md',
    'pages/docs-lottiefiles-com/en/format/lottie-json/specification-md.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
