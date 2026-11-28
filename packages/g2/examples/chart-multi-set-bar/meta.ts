// g2 example: Multi-set bar chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Multi-set bar chart',
  summary:
    'Quarterly revenue of three products as side-by-side bars: colour splits each x category into a series and a dodgeX transform sets the bars next to each other.',
  section: 'Chart Gallery',
  tags: ['interval', 'dodgeX', 'encode.color'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/multi-set-bar.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
