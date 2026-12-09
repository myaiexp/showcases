// opentype-js example: Pixel font
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pixel font',
  summary:
    'A typeable font crafted from a 5×7 bitmap: every lit pixel becomes a square contour in a Path, every character a Glyph, the whole alphabet one Font.',
  section: 'Crafting Fonts',
  tags: ['new Font', 'new Glyph', 'Path.moveTo', 'Path.close'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/glyph.mjs', 'repo/src/path.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
