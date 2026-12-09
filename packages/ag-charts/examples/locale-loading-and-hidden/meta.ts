// ag-charts example: Translated Loading and Hidden Series
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Translated Loading and Hidden Series',
  summary:
    'The loading overlay and the no-visible-series overlay both read their text from localeText. This chart cycles through loading, all series hidden and normal states with German strings set for overlayLoadingData and overlayNoVisibleSeries.',
  section: 'Interactivity',
  tags: ['locale.localeText', 'overlayLoadingData', 'overlayNoVisibleSeries', 'loading'],
  docs: [
    `${D}/localisation/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
