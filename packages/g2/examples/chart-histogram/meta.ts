// g2 example: Histogram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Histogram',
  summary:
    'Athlete weights grouped into 30 bins: a rect mark with a binX transform that counts rows per bin, so bar width is a weight interval and height is how many athletes fall in it.',
  section: 'Chart Gallery',
  tags: ['rect', 'binX', 'thresholds', 'count'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/histogram.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
