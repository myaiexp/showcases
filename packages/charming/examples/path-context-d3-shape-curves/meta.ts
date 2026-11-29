// charming example: pathContext with d3-shape curves
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'pathContext with d3-shape curves',
  summary:
    'cm.pathContext() records path commands as arrays instead of a string. Handing it to d3.line().context() lets any d3 curve write into it, and toArray() is exactly what cm.path takes as d on the Canvas renderer. Five curve types run through the same moving points.',
  section: 'Path',
  tags: ['cm.pathContext', 'toArray', 'cm.path', 'd3.line', 'd3.curve', 'cm.canvas'],
  docs: ['repo/docs/path.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
