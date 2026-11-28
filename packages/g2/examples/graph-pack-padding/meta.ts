// g2 example: Circle packing with padding
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Circle packing with padding',
  summary:
    'The pack mark on the flare hierarchy with layout.padding set to 5 so sibling circles keep a gap, and depth mapped to an HCL colour interpolation; the full view lets you change the padding.',
  section: 'Graph',
  tags: ['pack', 'layout.padding', 'encode.depth', 'interpolateHcl'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/graph/pack.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
