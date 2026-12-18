// mosaic-vgplot example: Olympic athletes explorer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Olympic athletes explorer',
  summary:
    'Eleven thousand Olympians. Menus and a name search populated from the database filter a height-weight scatter with per-sex regression lines and a scrollable, sortable table; hovering a row rings that athlete in the plot.',
  section: 'Highlights',
  tags: ['menu', 'search', 'table', 'regressionY', 'intervalXY', 'Selection.intersect', 'include', 'empty', 'Fixed'],
  docs: [
    'repo/docs/inputs/index.md',
    'repo/docs/api/inputs/menu.md',
    'repo/docs/api/inputs/search.md',
    'repo/docs/api/inputs/table.md',
    'repo/docs/api/core/selection.md',
    'repo/docs/api/vgplot/marks.md',
    'repo/docs/api/vgplot/interactors.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
