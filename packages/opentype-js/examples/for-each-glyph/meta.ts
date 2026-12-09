// opentype-js example: forEachGlyph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'forEachGlyph',
  summary:
    'Font.forEachGlyph’s callback receives each glyph with its x, y and size: here it draws every glyph’s advance box and origin, kerning included.',
  section: 'Font',
  tags: ['Font.forEachGlyph', 'Glyph.getPath', 'advanceWidth'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/glyph.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
