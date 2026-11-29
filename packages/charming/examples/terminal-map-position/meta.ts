// charming example: Terminal mapPosition onto the grid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal mapPosition onto the grid',
  summary:
    'Positions on the terminal are cells, so data values need mapping onto the grid. cm.mapPosition scales x to the renderer\'s columns and y to its rows, with padding and reverseY so larger values sit higher. A live scatter plot of two moving waves uses it with no manual arithmetic.',
  section: 'Terminal',
  tags: ['cm.mapPosition', 'padding', 'reverseY', 'cm.terminal', 'cm.point'],
  docs: ['repo/docs/terminal.md', 'repo/docs/transform.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
