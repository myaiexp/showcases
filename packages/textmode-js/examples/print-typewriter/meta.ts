// textmode-js example: Typewriter print
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Typewriter print',
  summary:
    'A growing prefix of a string is printed with charColor and cellColor, ending in a blinking block cursor made with invert(). Printed text follows the same drawing state as any other glyph.',
  section: 'Text and Glyph Ramps',
  tags: ['print', 'charColor', 'cellColor', 'invert'],
  docs: ['repo/docs/text-and-glyph-ramps.md', 'repo/api/textmode.js/classes/Textmodifier/methods/print.md', 'repo/api/textmode.js/classes/Textmodifier/methods/invert.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
