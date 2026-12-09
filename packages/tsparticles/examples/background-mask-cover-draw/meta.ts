// tsparticles example: A moving cover for the mask
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A moving cover for the mask',
  summary:
    'Instead of a flat cover color, a draw callback paints the cover, here a hue that cycles. The particles still cut through it.',
  section: 'Root Options',
  tags: ['backgroundMask.cover.draw', 'backgroundMask.composite'],
  docs: ['repo/markdown/Options/BackgroundMask.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
