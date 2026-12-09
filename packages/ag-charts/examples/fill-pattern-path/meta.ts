// ag-charts example: Custom Path Pattern
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Custom Path Pattern',
  summary:
    'A pattern can also be drawn from SVG path data. The path is a wave here, repeated across each bar, and sliders change its stroke width and scale.',
  section: 'Data Elements',
  tags: ['fill.pattern', 'path', 'strokeWidth'],
  docs: [
    `${D}/fills/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
