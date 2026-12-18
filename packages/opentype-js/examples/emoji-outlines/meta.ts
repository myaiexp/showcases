// opentype-js example: Emoji outlines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Emoji outlines',
  summary:
    'A grid of Noto Emoji glyphs traced with a moving stroke dash and then flooded with colour, cell after cell: emoji in an outline font are glyph paths like any letter.',
  section: 'Highlights',
  tags: ['Font.hasChar', 'Font.charToGlyph', 'Glyph.getPath', 'Path.draw', 'emoji'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/glyph.mjs', 'repo/src/path.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
