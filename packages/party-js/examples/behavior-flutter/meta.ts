// party-js example: drag edgeRatio flutter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'drag edgeRatio flutter',
  summary:
    'Spinning strips fall with the same terminal velocity and edgeRatio 1, 0.4 and 0.1. A lower ratio lets a tilted strip glide sideways, so it sways wider.',
  section: 'Behaviors',
  tags: ['drag', 'edgeRatio', 'randomSpin', 'randomOrientation'],
  docs: [
    'repo/docs/src/content/docs/concepts/behaviors.mdx',
    'repo/src/behavior/drag.ts',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
