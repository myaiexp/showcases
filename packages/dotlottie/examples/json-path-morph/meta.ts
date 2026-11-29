// dotlottie example: Path keyframes that morph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Path keyframes that morph',
  summary:
    'A `sh` shape holds a bezier (`v` vertices, `i` and `o` tangents relative to each vertex, `c` closed). Animate it by keyframing the path itself: with the same vertex count in every keyframe the shape morphs, here square to circle to diamond and back.',
  section: 'Lottie JSON',
  tags: ['sh', 'path', 'bezier', 'v', 'i', 'o', 'c', 'morph'],
  docs: [
    'repo/docs/shapes.md',
    'repo/docs/values.md',
    'repo/docs/breakdown/bezier.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
