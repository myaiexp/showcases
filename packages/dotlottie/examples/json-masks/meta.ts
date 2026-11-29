// dotlottie example: Masks clip a layer to a bezier
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Masks clip a layer to a bezier',
  summary:
    'A layer\'s `masksProperties` clip it to animated bezier paths. Each mask has a mode (`a` add, `s` subtract, `i` intersect), an opacity, an expansion `x` and an `inv` flag. A gradient panel is shaped by an add mask that morphs from a square to a circle, and a subtract mask punches a hole whose `x` expansion grows.',
  section: 'Lottie JSON',
  tags: ['masksProperties', 'hasMask', 'mode', 'inv', 'pt', 'x'],
  docs: [
    'repo/docs/layers.md',
    'repo/docs/properties.md',
    'repo/docs/values.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
