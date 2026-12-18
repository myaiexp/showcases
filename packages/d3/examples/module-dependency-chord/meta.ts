// d3 example: Which D3 modules build on which
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Which D3 modules build on which',
  summary:
    'D3’s own modules as a directed chord diagram: an arrow ribbon runs from each module to every d3 module it depends on, read from the published package.json files. Hover a module to keep only its ribbons; cards step round the circle.',
  section: 'Highlights',
  tags: ['chordDirected', 'chord.padAngle', 'chord.sortSubgroups', 'ribbonArrow', 'ribbon.radius', 'ribbon.padAngle', 'ribbonArrow.headRadius', 'arc', 'interpolateTurbo', 'quantize'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/docs/d3-chord/chord.md',
    'repo/docs/d3-chord/ribbon.md',
    'repo/docs/d3-chord.md',
    'repo/docs/d3-shape/arc.md',
    'repo/docs/d3-scale-chromatic/sequential.md',
    'repo/docs/d3-interpolate.md',
    'repo/docs/d3-interpolate/value.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
