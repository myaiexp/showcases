// charming example: Terminal figlet gradient
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal figlet gradient',
  summary:
    'A figlet banner\'s fill can be a function of each character\'s column, row and the banner\'s width, so a d3-scale-chromatic interpolator paints it as a gradient. Shifting the input over time makes the sinebow rainbow slide through the ghost-font letters.',
  section: 'Terminal',
  tags: ['cm.figlet', 'fill function', 'd3.interpolateSinebow', 'cm.terminal'],
  docs: ['repo/docs/terminal.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
