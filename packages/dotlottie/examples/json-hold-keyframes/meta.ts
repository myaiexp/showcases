// dotlottie example: Hold keyframes: values that step
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hold keyframes: values that step',
  summary:
    'A keyframe with `h: 1` holds its value until the next one instead of interpolating. The left square steps through four colours and four positions with holds; the right one does the same journey eased, for comparison.',
  section: 'Lottie JSON',
  tags: ['hold', 'h: 1', 'keyframes', 'Lottie JSON'],
  docs: [
    'repo/docs/properties.md',
    'repo/docs/values.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
