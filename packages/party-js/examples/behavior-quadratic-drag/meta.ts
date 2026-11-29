// party-js example: Quadratic vs linear drag
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Quadratic vs linear drag',
  summary:
    'Fast upward launches under the built-in linear drag() and a custom quadraticDrag() with the same terminal velocity. Linear drag loses a fixed fraction per second, quadratic drag slams on at high speed.',
  section: 'Behaviors',
  tags: ['drag', 'Behavior', 'gravity'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/drag.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
