// mosaic-vgplot example: Penguin regressions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Penguin regressions',
  summary:
    'Bill depth against bill length: the fit over all penguins slopes down while each species slopes up. Brushing any region refits every line and its 95% band in one aggregate query per mark.',
  section: 'Highlights',
  tags: ['regressionY', 'ci', 'intervalXY', 'highlight', 'filterBy', 'colorLegend', 'Fixed'],
  docs: ['repo/docs/vgplot/index.md', 'repo/docs/api/vgplot/marks.md', 'repo/docs/api/vgplot/interactors.md', 'repo/docs/api/vgplot/legends.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
