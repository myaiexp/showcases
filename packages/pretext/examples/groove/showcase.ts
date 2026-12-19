// pretext showcase: poems pressed into the grooves of a spinning record
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Groove',
  summary:
    'A record whose grooves are poems. Pretext sets one line into every concentric ring, its width the ring\'s circumference, so inner rings take fewer words, and each word is drawn along the arc from the segment widths. The stylus follows a track inward, the ring under it glows, and the label fits that line into its circle row by row. Drag the record to scratch it or fling it, change the groove density and tracking to press it again, or flip the side.',
  tags: [
    'prepareWithSegments',
    'layoutNextLineRange',
    'materializeLineRange',
    'measureLineStats',
    'segment widths',
    'segment kinds',
    'letterSpacing',
  ],
  docs: ['repo/README.md'],
  added: '2026-12-19',
});
