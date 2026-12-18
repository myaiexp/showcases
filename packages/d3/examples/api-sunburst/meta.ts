// d3 example: D3’s own API as a sunburst
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'D3’s own API as a sunburst',
  summary:
    'Every symbol in the docs’ API index, by module and topic, as a sunburst: d3.partition lays the tree out and d3.arc draws it. Click a ring to zoom in, the centre to zoom out; one transition.tween moves the angle and radius scale domains and every arc is redrawn from them.',
  section: 'Highlights',
  tags: ['hierarchy', 'node.sum', 'node.sort', 'partition', 'partition.size', 'arc', 'arc.padAngle', 'transition.tween', 'interpolate', 'scaleLinear', 'interpolateRainbow', 'quantize'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/api.md',
    'repo/docs/d3-hierarchy/hierarchy.md',
    'repo/docs/d3-hierarchy/partition.md',
    'repo/docs/d3-shape/arc.md',
    'repo/docs/d3-transition/modifying.md',
    'repo/docs/d3-interpolate/value.md',
    'repo/docs/d3-interpolate.md',
    'repo/docs/d3-scale/linear.md',
    'repo/docs/d3-scale-chromatic/cyclical.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
