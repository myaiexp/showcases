// dotlottie example: Trim paths draw a stroke on
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Trim paths draw a stroke on',
  summary:
    'A `tm` modifier shows only the stretch of its sibling paths between `s` and `e` (percent of the length), shifted by `o` (degrees, 360 is one lap). Animating `e` draws a path on; animating `s` and `o` too makes a chasing segment.',
  section: 'Lottie JSON',
  tags: ['tm', 'trim path', 's', 'e', 'o', 'stroke'],
  docs: [
    'repo/docs/shapes.md',
    'repo/docs/properties.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
