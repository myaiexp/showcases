// textmode-js example: Measuring FIGlet text
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Measuring FIGlet text',
  summary:
    'figTextWidth(), figTextHeight() and figTextBounds() report how many cells a banner needs for a given layout. The sketch uses them to centre the text and draw a pink frame around it, and the caption prints the numbers.',
  section: 'FIGlet Typography',
  tags: ['figTextWidth', 'figTextHeight', 'figTextBounds', 'figText'],
  docs: ['repo/docs/figlet-typography.md', 'repo/api/textmode.figlet.js/interfaces/TextmodifierFigletExtensions/methods/figTextWidth.md', 'repo/api/textmode.figlet.js/interfaces/TextmodifierFigletExtensions/methods/figTextBounds.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
