// ag-charts example: Line Interpolation
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Line Interpolation',
  summary:
    'interpolation.type chooses how points are joined: linear straight segments, smooth curves or step lines. A select picks the type for the line, and the card cycles through them.',
  section: 'Line',
  tags: ['line', 'interpolation', 'smooth', 'step', 'linear'],
  docs: [
    `${D}/line-series/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
