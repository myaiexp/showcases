// css-doodle showcase: Tile showroom
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Tile showroom',
  summary:
    'A showroom floor of glazed tiles stretching away in perspective, lit by a warm lamp that follows your finger. Switch between hexagons, Cairo pentagons, Penrose rhombs, flagstones, Hankin stars and rounded squares, choose a glaze (zellige, terracotta, Delft blue, encaustic, majolica), set the grout, and tap any tile to re-glaze it with a springy settle.',
  tags: ['@tile', 'op', 'star', 'relax', 'round', '@p', '@r', '@match', 'click:cell', '@spring', 'oklch', 'seed'],
  docs: [
    'pages/css-doodle-com/reference/function-tile.md',
    'pages/css-doodle-com/reference/event-click-cell.md',
    'pages/css-doodle-com/addons.md',
    'pages/css-doodle-com/reference/function-match.md',
  ],
  added: '2026-12-19',
});
