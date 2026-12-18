// charming example: Matrix rain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Matrix rain',
  summary:
    'Digital rain on the terminal renderer: one falling drop per column, each a group translated to its head and a trail of points fading from white to dark green. The nested flow passes each drop to a data function that returns its trail, and every cell is a terminal cell object with a random half-width katakana character and a foreground colour.',
  section: 'Highlights',
  tags: ['cm.terminal', 'cm.group', 'cm.point', 'flow.data(fn)', 'cells', 'fg'],
  docs: ['repo/docs/terminal.md', 'repo/docs/flow.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
