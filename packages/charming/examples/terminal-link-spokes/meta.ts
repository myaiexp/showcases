// charming example: Terminal links as character lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal links as character lines',
  summary:
    'A link on the terminal rasterises a straight line between two cells, drawn with its stroke cell. Twelve links share one start point and sweep around it like clock hands, each in its own character and colour.',
  section: 'Terminal',
  tags: ['cm.link', 'stroke', 'cell', 'cm.group', 'rotate', 'cm.terminal'],
  docs: ['repo/docs/terminal.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
