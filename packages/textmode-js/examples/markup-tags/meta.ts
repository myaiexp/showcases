// textmode-js example: Inline markup tags
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inline markup tags',
  summary:
    'print() parses BBCode-style tags: fg, bg, inv, rot, fx and fy, nested and animated. The block of lines shows each tag styling only the glyphs inside it.',
  section: 'Text and Glyph Ramps',
  tags: ['print', '[fg]', '[bg]', '[inv]', '[rot]', '[fx]', '[fy]'],
  docs: ['repo/docs/text-and-glyph-ramps.md', 'repo/api/textmode.js/classes/Textmodifier/methods/print.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
