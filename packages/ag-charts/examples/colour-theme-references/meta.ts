// ag-charts example: Theme Parameter References
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Theme Parameter References',
  summary:
    'A colour can reference a theme parameter instead of a literal. Series fill points at accentColor, foregroundColor blends the accent onto the background with onto, and axisLineColor mixes the accent at 50 percent. A slider moves the accent hue and everything follows.',
  section: 'Layout & Styling',
  tags: ['ref', 'mix', 'onto', 'ontoColor', 'theme.params', 'accentColor'],
  docs: [
    `${D}/colours/index.mdoc`,
    `${D}/themes/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
