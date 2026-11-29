// charming example: Terminal double mode: emoji and CJK
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal double mode: emoji and CJK',
  summary:
    'In mode "double" each cell is two characters wide, so wide glyphs such as emoji and CJK characters fit exactly one cell when their cell sets wide: true. A rose curve of emoji turns above a line of Chinese characters, each placed as a point.',
  section: 'Terminal',
  tags: ['mode: double', 'wide', 'ch', 'cm.point', 'cm.terminal'],
  docs: ['repo/docs/terminal.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
