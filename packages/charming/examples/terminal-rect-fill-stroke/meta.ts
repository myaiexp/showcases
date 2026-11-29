// charming example: Terminal rect: fill cells and stroke cells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal rect: fill cells and stroke cells',
  summary:
    'On the terminal a rect\'s fill and stroke are cells, not colours: fill is the character that floods the inside, stroke the one that outlines it. Three rects show a fill alone, a stroke alone and both, and the characters and sizes change as they breathe.',
  section: 'Terminal',
  tags: ['cm.rect', 'fill', 'stroke', 'cell', 'cm.terminal'],
  docs: ['repo/docs/terminal.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
