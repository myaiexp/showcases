// g2 example: K-line (candlestick) chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'K-line (candlestick) chart',
  summary:
    'Sixty trading days as candlesticks: a link mark draws each high-low wick and an interval over [start, end] draws the body, coloured by a function that compares open and close.',
  section: 'Chart Gallery',
  tags: ['link', 'interval', 'encode.y', 'scale.color.domain', 'scale.x.compare'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/k-chart.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
