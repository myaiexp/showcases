// css-doodle showcase: Type wall
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Type wall',
  summary:
    'A line of big display type set as ordinary page elements, with css-doodle taking each letter as a cell of its own: a blob-shaped tile, a colour and a wave in time for every one. Tap a letter to knock it and its neighbours. Type your own line, or pick a preset, and the wall sets it again at the largest size that fits.',
  tags: ['cells', '::letters', '@shape', '@R.t', '@t', '@p', '@ri', '@udx', '@udy', 'click:cell'],
  docs: [
    'pages/css-doodle-com/reference/attribute-cells.md',
    'pages/css-doodle-com/reference/event-click-cell.md',
    'pages/css-doodle-com/reference/function-shape.md',
    'pages/css-doodle-com/reference/function-t.md',
    'pages/css-doodle-com/reference/function-p.md',
  ],
  added: '2026-12-19',
});
