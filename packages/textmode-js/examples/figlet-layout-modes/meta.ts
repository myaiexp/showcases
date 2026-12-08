// textmode-js example: FIGlet layout modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'FIGlet layout modes',
  summary:
    'The same word is rendered three times with horizontalLayout set to full, fitted and smushed. Full keeps whole letter boxes, fitted slides letters together until they touch, and smushed lets neighbouring glyph cells merge by the FIGlet rules.',
  section: 'FIGlet Typography',
  tags: ['figText', 'FigTextOptions', 'horizontalLayout', 'smushed', 'fitted'],
  docs: ['repo/docs/figlet-typography.md', 'repo/api/textmode.figlet.js/interfaces/FigTextOptions.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
