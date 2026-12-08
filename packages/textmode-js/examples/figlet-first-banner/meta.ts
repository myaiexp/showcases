// textmode-js example: First FIGlet banner
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'First FIGlet banner',
  summary:
    'A FIGfont is built in code by rasterising letters from a canvas, parsed with parseFigFont(), made active with figFont() and drawn as a large banner with figText(), centred on the grid. A text box changes the words.',
  section: 'FIGlet Typography',
  tags: ['FigletPlugin', 'parseFigFont', 'figFont', 'figText', 'figTextAlign', 'figTextBaseline'],
  docs: ['repo/docs/figlet-typography.md', 'repo/api/textmode.figlet.js/interfaces/TextmodifierFigletExtensions/methods/parseFigFont.md', 'repo/api/textmode.figlet.js/interfaces/TextmodifierFigletExtensions/methods/figText.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
