// quickdraw example: Dash Styles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dash Styles',
  summary:
    'A scripted pointer draws a rectangle, an arrow and a pen stroke in each of draw, solid, dashed and dotted. The pen and the shape honor all four; the arrow tool turns the hand-drawn look into solid. The full view adds a dash select that sets the pen.',
  section: 'Themes, colors & grids',
  tags: ['setStyle', 'DASH_IDS', 'dash', 'arrow', 'draw tool'],
  docs: ['repo/apps/docs/content/headless.mdx', 'repo/packages/core/src/palette.js', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
