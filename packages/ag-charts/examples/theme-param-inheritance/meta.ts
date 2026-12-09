// ag-charts example: Parameter Inheritance
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Parameter Inheritance',
  summary:
    'Foundation parameters supply the defaults of more specific ones. Changing only foregroundColor changes textColor, which changes subtleTextColor, so title, axis labels and subtitle all follow while nothing else is set.',
  section: 'Themes',
  tags: ['theme.params', 'foregroundColor', 'textColor', 'subtleTextColor'],
  docs: [
    `${D}/themes/index.mdoc`,
    `${D}/theme-parameters/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
