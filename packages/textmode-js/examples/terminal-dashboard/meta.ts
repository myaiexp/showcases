// textmode-js example: Terminal dashboard
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal dashboard',
  summary:
    'A live operations panel written entirely with print: an inverted title bar, a right-aligned clock, service rows with coloured status tags and load bars, a block-glyph sparkline and a footer whose arrow rotates. All styling inside the strings is inline markup ([fg], [bg], [inv], [rot], [fx]).',
  section: 'Highlights',
  tags: ['print', 'printAlign', '[fg]', '[bg]', '[inv]', '[rot]', '[fx]', 'createGlyphRamp'],
  docs: ['repo/docs/text-and-glyph-ramps.md', 'repo/api/textmode.js/classes/Textmodifier/methods/print.md', 'repo/api/textmode.js/classes/Textmodifier/methods/printAlign.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
