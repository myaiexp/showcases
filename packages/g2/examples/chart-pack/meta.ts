// g2 example: Circle packing chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Circle packing chart',
  summary:
    'The flare hierarchy packed into nested circles by the pack mark: value sizes the leaves and the depth channel colours each level along an HCL interpolation from mint to slate.',
  section: 'Chart Gallery',
  tags: ['pack', 'encode.depth', 'scale.color.interpolate', 'interpolateHcl'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/pack.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
