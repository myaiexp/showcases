// ag-charts example: Colour References in Theme Params
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Colour References in Theme Params',
  summary:
    'Any colour parameter can point at another instead of holding a literal. subtleTextColor is the text colour at 60 percent, and tooltipBackgroundColor blends 10 percent of the accent onto the background, so changing the accent updates all three.',
  section: 'Themes',
  tags: ['ref', 'mix', 'onto', 'theme.params', 'tooltipBackgroundColor'],
  docs: [
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
