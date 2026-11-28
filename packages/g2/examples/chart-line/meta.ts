// g2 example: Line chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Line chart',
  summary:
    'Monthly share prices of five stocks as one line per symbol: the time scale parses the date strings and colour splits the series. A brush-free tooltip crosshair shows all series at a date.',
  section: 'Chart Gallery',
  tags: ['line', 'encode.series', 'scale.time', 'tooltip'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/line.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
