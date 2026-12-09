// ag-charts example: Custom Locale Text
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Custom Locale Text',
  summary:
    'locale.localeText is a dictionary of translation keys. Spreading AG_CHARTS_LOCALE_EN_US and replacing a few keys changes the no-data and no-visible-series overlay messages, and any missing key falls back to English.',
  section: 'Interactivity',
  tags: ['locale.localeText', 'AG_CHARTS_LOCALE_EN_US', 'overlayNoData'],
  docs: [
    `${D}/localisation/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
