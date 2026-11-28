// g2 example: Distribution curve
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Distribution curve',
  summary:
    'A thousand seeded normal samples binned by a custom data transform into frequency densities and drawn as a smooth line (shape smooth), so the bell shape shows without bars.',
  section: 'Chart Gallery',
  tags: ['line', 'shape.smooth', 'data.transform.custom', 'normal distribution'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/distributioncurve.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
