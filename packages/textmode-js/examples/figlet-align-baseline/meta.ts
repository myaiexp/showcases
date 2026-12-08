// textmode-js example: FIGlet alignment and baseline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'FIGlet alignment and baseline',
  summary:
    'A banner is placed at a fixed anchor marked with a crosshair. figTextAlign() sets whether the anchor is the left, centre or right of the text, and figTextBaseline() whether it is the top, centre, bottom or declared baseline row. Menus pick both, and cards step through them.',
  section: 'FIGlet Typography',
  tags: ['figTextAlign', 'figTextBaseline', 'figText'],
  docs: ['repo/docs/figlet-typography.md', 'repo/api/textmode.figlet.js/interfaces/TextmodifierFigletExtensions/methods/figTextAlign.md', 'repo/api/textmode.figlet.js/interfaces/TextmodifierFigletExtensions/methods/figTextBaseline.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
