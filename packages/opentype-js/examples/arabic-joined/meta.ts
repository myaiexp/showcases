// opentype-js example: Arabic, joined
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arabic, joined',
  summary:
    'Arabic phrases in Scheherazade, shaped right to left with every letter in its joined form; a highlight walks the glyphs in reading order and names the initial, medial or final form stringToGlyphs chose.',
  section: 'Highlights',
  tags: ['Font.stringToGlyphs', 'Font.getPaths', 'arab', 'init', 'medi', 'fina', 'rlig'],
  docs: ['repo/README.md', 'repo/src/font.mjs', 'repo/src/bidi.mjs', 'repo/src/features/arab/arabicPresentationForms.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
