// textmode-js example: Click ripples
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Click ripples',
  summary:
    'Each mouse press drops a ring wave into the grid, and the rings add up where they meet; the mouse itself leaves a bright wake. mousePressed hands over the press position in the same centred cell coordinates the drawing uses, and every cell turns the summed wave height into a glyph from a ramp.',
  section: 'Highlights',
  tags: ['mousePressed', 'mouse', 'dist', 'createGlyphRamp', 'colorMode', 'point'],
  docs: ['repo/docs/event-handling.md', 'repo/docs/grid-and-coordinates.md', 'repo/docs/text-and-glyph-ramps.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
