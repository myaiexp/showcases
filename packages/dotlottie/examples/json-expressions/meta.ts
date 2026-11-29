// dotlottie example: Expressions on properties
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Expressions on properties',
  summary:
    'A property can carry an expression in `x`: JavaScript that must set `$bm_rt`, with `time` and the property\'s own `value` in scope. ThorVG runs them: a rotation from `time`, a position built on `value` and `Math.cos`, an `ease()` slide, and `loopOut()` repeating keyframes. Theme rules take an `expression` too, but their result renders black.',
  section: 'Lottie JSON',
  tags: ['x', 'expression', '$bm_rt', 'time', 'value', 'ease', 'loopOut'],
  docs: [
    'repo/docs/expressions.md',
    'repo/docs/properties.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
