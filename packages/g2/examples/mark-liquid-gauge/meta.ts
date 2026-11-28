// g2 example: Liquid gauge
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Liquid gauge',
  summary:
    'The liquid mark fills a circle to a fraction given as the bare data value (0.3 here), with outlineBorder, outlineDistance and waveLength styling the wave; the full view adds a slider for the level.',
  section: 'Mark',
  tags: ['liquid', 'data', 'outlineBorder', 'outlineDistance', 'waveLength'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/liquid.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
