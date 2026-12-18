// opentype-js example: Text on a circle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Text on a circle',
  summary:
    'Two lines of Fira Sans run around counter-rotating rings, sized so each fills its circumference exactly: Font.forEachGlyph gives every glyph its kerned pen position, which becomes an angle on the ring.',
  section: 'Highlights',
  tags: ['Font.forEachGlyph', 'Font.getAdvanceWidth', 'Glyph.getPath', 'kerning'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/glyph.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
