// dotlottie example: Linear and radial gradients, fill and stroke
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Linear and radial gradients, fill and stroke',
  summary:
    '`gf` and `gs` take a start point `s`, an end point `e`, a type `t` (1 linear, 2 radial) and colour stops in `g`: a flat list of offset, r, g, b, with `p` counting the stops. A radial gradient can shift its highlight with `h` and `a`. Here the start and end points are animated.',
  section: 'Lottie JSON',
  tags: ['gf', 'gs', 'gradient', 'g', 'p', 't', 's', 'e'],
  docs: [
    'repo/docs/shapes.md',
    'repo/docs/values.md',
    'repo/docs/properties.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
