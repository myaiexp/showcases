// textmode-js example: FIGlet wrapping and direction
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'FIGlet wrapping and direction',
  summary:
    'A phrase is drawn with wrap set to none, word or char and a maxCols width you can slide, so long banners break onto several lines. A direction menu switches between the font\'s own direction, left to right and right to left.',
  section: 'FIGlet Typography',
  tags: ['figText', 'wrap', 'maxCols', 'direction', 'FigTextOptions'],
  docs: ['repo/docs/figlet-typography.md', 'repo/api/textmode.figlet.js/interfaces/FigTextOptions.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
