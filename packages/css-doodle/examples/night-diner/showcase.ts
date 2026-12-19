// css-doodle showcase: Night diner
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Night diner',
  summary:
    'A roadside diner\u2019s neon sign on a brick wall at night. Every tube is a stroked @svg path: a coffee cup with rising steam from @arc and path curves, cursive lettering, block capitals, and an arrow with twelve bulbs chasing through it. @svg-filter blur layers give each tube its white-hot core and coloured halo, and one faulty letter flickers on @r-picked dips. Tap a tube group to switch it, or throw the power switch and watch draw light the sign stroke by stroke while the wall and the wet pavement pick up its colours.',
  tags: ['@svg', 'draw', 'animate', '@svg-filter', '@arc', '@r', '@grid', '@row', '@content', '@keyframes'],
  docs: [
    'pages/css-doodle-com/reference/function-svg.md',
    'pages/css-doodle-com/reference/function-svg-filter.md',
    'pages/css-doodle-com/reference/function-arc.md',
    'pages/css-doodle-com/reference/function-r.md',
    'pages/css-doodle-com/reference/selector-row.md',
  ],
  added: '2026-12-19',
});
