// textmode-js example: FIGlet cell colours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'FIGlet cell colours',
  summary:
    'A banner is coloured with a static value or with a callback that receives each cell\'s context. One resolver cycles a rainbow by column, another colours each input letter, and the cell colour makes stripes by banner row.',
  section: 'FIGlet Typography',
  tags: ['figText', 'charColor', 'cellColor', 'FigTextCellContext'],
  docs: ['repo/docs/figlet-typography.md', 'repo/api/textmode.figlet.js/interfaces/FigTextCellContext.md', 'repo/api/textmode.figlet.js/interfaces/FigTextOptions.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
