// ag-charts example: Fixed Chart Size
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Fixed Chart Size',
  summary:
    'A chart fills its container by default. The width and height options fix its size instead, so the chart stays that big inside a larger container. Sliders change both.',
  section: 'Layout & Styling',
  tags: ['width', 'height', 'container'],
  docs: [
    `${D}/layout/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
