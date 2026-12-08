// billboard-js example: Selection API
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Selection API',
  summary:
    'chart.select(), chart.unselect() and chart.selected() change and read the selection from code, per series and per index.',
  section: 'Interaction & Selection',
  tags: ['chart.select', 'chart.unselect', 'chart.selected'],
  docs: [
    'repo/src/Chart/api/selection.ts',
    'repo/src/config/Options/data/selection.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
