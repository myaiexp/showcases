// pretext showcase: text poured into shapes you can reshape
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Calligram',
  summary:
    'A printed poster in which the text is the outline: a love letter poured into a heart, rain into a teardrop, a message into a bottle. Pretext lays one line into every row of the shape, justified from the segment widths, and refits the type size so the words fill it exactly once. Drag any of the eight handles and the text reflows on every pointer move, or press a shape button to watch the outline morph.',
  tags: [
    'prepareWithSegments',
    'layoutNextLineRange',
    'materializeLineRange',
    'segment widths',
    'segment kinds',
    'justification',
  ],
  docs: ['repo/README.md'],
  added: '2026-12-19',
});
