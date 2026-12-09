// ag-charts example: Border Parameters
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Border Parameters',
  summary:
    'Border parameters share one shape. borderWidth and borderRadius set defaults for every bordered element, and an element-specific tooltipBorder of width and colour overrides it. The tooltip is the visible element here.',
  section: 'Themes',
  tags: ['theme.params', 'borderColor', 'borderWidth', 'borderRadius', 'tooltipBorder'],
  docs: [
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
