// g2 example: symmetryY: a streamgraph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "symmetryY: a streamgraph",
  summary:
    'Unemployment by industry stacked around a centre line. symmetryY after stackY shifts every stack so it is centred on zero, turning an area chart into a stream.',
  section: "Transform",
  tags: ['symmetryY', 'stackY', 'area', 'groupBy'],
  docs: [
    'repo/site/docs/manual/core/transform/symmetryY.en.md',
    'repo/site/docs/manual/core/transform/stackY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
