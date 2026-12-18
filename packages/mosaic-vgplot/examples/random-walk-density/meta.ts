// mosaic-vgplot example: A thousand random walks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A thousand random walks',
  summary:
    'Half a million rows generated in DuckDB with a window sum over random steps, drawn by denseLine as a raster of line density. Arc-length normalization and smoothing bandwidth are Params.',
  section: 'Highlights',
  tags: ['denseLine', 'normalize', 'bandwidth', 'z', 'Param.value', 'menu', 'slider', 'colorScale'],
  docs: [
    'repo/docs/vgplot/index.md',
    'repo/docs/api/vgplot/marks.md',
    'repo/docs/api/core/coordinator.md',
    'repo/docs/api/sql/window-functions.md',
    'repo/docs/api/inputs/menu.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
