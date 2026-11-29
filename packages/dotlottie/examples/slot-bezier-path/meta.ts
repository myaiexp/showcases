// dotlottie example: setBezierPathSlot: swap or morph a shape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'setBezierPathSlot: swap or morph a shape',
  summary:
    'A path property can be a slot too. `setBezierPathSlot(id, { v, i, o, c })` replaces its geometry, and an array of keyframes with the same vertex count morphs between shapes. Present in 0.83.2 although the docs do not list it.',
  section: 'Slots',
  tags: ['setBezierPathSlot', 'bezier_path', 'BezierPath', 'morph'],
  docs: [
    'repo/references/dynamic-slots.md',
    'pages/docs-lottiefiles-com/en/runtimes/distributions/js/v0-x/api/reference-md.md',
    'repo/docs/values.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
