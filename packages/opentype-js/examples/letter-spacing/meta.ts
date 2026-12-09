// opentype-js example: Letter spacing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Letter spacing',
  summary:
    'The letterSpacing render option, in ems, opens and closes a line of text; the slider sweeps it from tight to loose.',
  section: 'Render Options',
  tags: ['letterSpacing', 'Font.forEachGlyph', 'GlyphRenderOptions'],
  docs: ['repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
