// g2 example: Seattle weather as a calendar heatmap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Seattle weather as a calendar heatmap',
  summary:
    'Every day of 2015 in Seattle as a cell placed by week and weekday, coloured by the day high. The full view colours by low, rain or wind instead.',
  section: 'Highlights',
  tags: ['cell', 'sequential', 'turbo', 'inset', 'tickFilter'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/cell.en.md',
    'repo/site/docs/manual/core/color.en.md',
    'repo/site/docs/manual/component/axis.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
