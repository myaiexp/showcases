// ag-charts example: Initial State
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Initial State',
  summary:
    'The initialState option creates a chart with a saved state already applied. Its legend array lists series by id with a visible flag, and updating the option at runtime changes the legend state again. Buttons toggle which series start hidden.',
  section: 'Chart API',
  tags: ['initialState', 'legend', 'seriesId', 'visible'],
  docs: [
    `${D}/api-state/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
