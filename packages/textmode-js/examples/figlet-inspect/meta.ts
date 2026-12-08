// textmode-js example: Inspecting a FIGfont
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inspecting a FIGfont',
  summary:
    'The sketch reads a parsed TextmodeFigFont directly: its name, height, baseline, hardblank, default layout and direction, the rows of one FIGcharacter from getCharacter(), and the cell count that planText() produces for two copies of it. A text box picks the character.',
  section: 'FIGlet Typography',
  tags: ['figFont', 'TextmodeFigFont', 'getCharacter', 'planText', 'parseFigFont'],
  docs: ['repo/docs/figlet-typography.md', 'repo/api/textmode.figlet.js/classes/TextmodeFigFont.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
