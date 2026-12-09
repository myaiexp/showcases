// ag-charts example: Series Styler
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Series Styler',
  summary:
    'A styler in theme overrides is called once per series. Any series whose yKey includes benchmark is grey and the rest are blue, in the chart and in the legend.',
  section: 'Data Elements',
  tags: ['styler', 'theme.overrides'],
  docs: [
    `${D}/stylers/index.mdoc`,
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
