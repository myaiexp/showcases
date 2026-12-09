// ag-charts example: Order of Application
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Order of Application',
  summary:
    'The title colour is set in four places, each overriding the one before. The base theme gives the default, params.textColor changes it, overrides.common.title.color changes it again and the chart\'s own title.color wins. A control picks how many levels apply.',
  section: 'Themes',
  tags: ['theme.baseTheme', 'params', 'overrides', 'title.color'],
  docs: [
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
