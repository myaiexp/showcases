// opentype-js example: Kerning option
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Kerning option',
  summary:
    'The kerning render option overlaid: the same text with kerning false (cyan) and true (ink) on one baseline shows where the pairs close up.',
  section: 'Render Options',
  tags: ['kerning', 'GlyphRenderOptions', 'Font.getPath'],
  docs: ['repo/README.md', 'repo/src/font.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
