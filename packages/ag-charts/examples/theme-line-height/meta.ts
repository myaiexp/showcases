// ag-charts example: Line Height Parameters
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Line Height Parameters',
  summary:
    'lineHeight in theme params is a ratio of the font size that each text element multiplies by its own size. Element parameters such as axisLabelLineHeight override it, which spaces the two lines of each category label.',
  section: 'Themes',
  tags: ['theme.params', 'lineHeight', 'axisLabelLineHeight', 'titleLineHeight'],
  docs: [
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
