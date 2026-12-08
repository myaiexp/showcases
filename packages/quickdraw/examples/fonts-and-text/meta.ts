// quickdraw example: Fonts and Text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fonts and Text',
  summary:
    'Text records in each of the four FontIds at all four sizes, a paragraph whose autosize is false so its w makes the words wrap, and geo labels at three labelScale values. A slider changes w and the lines re-flow.',
  section: 'Engine exports',
  tags: ['FontId', 'FONTS', 'FONT_SIZES', 'autosize', 'labelScale', 'text record'],
  docs: ['repo/packages/core/types/index.d.ts', 'repo/packages/core/src/palette.js', 'repo/packages/core/src/shapes.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
