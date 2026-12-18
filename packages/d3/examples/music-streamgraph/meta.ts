// d3 example: Fifty years of recorded music
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fifty years of recorded music',
  summary:
    'US music revenue by format from 1973 to 2018 (the docs’ RIAA table), stacked with d3.stack over a d3.index of year and format, and morphing by transition between the wiggle streamgraph, silhouette, zero baseline and expand offsets. Each format family shares a hue.',
  section: 'Highlights',
  tags: ['stack', 'stack.keys', 'stack.value', 'stackOrderInsideOut', 'stackOffsetWiggle', 'stackOffsetSilhouette', 'stackOffsetExpand', 'area', 'curveBasis', 'index', 'union', 'transition'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/d3-shape/stack.md',
    'repo/docs/d3-shape/area.md',
    'repo/docs/d3-shape/curve.md',
    'repo/docs/d3-array/group.md',
    'repo/docs/d3-array/sets.md',
    'repo/docs/d3-transition.md',
    'repo/docs/d3-color.md',
    'repo/docs/public/data/riaa-us-revenue.csv',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
