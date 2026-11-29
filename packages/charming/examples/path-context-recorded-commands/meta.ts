// charming example: pathContext: the recorded commands
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'pathContext: the recorded commands',
  summary:
    'pathContext offers the Canvas path methods (moveTo, lineTo, arcTo, quadraticCurveTo, closePath and the rest) and records each call. toArray() returns the commands as arrays, listed here beside the shape cm.path draws from them. A rounded rectangle\'s corner radius sweeps from square to a pill.',
  section: 'Path',
  tags: ['cm.pathContext', 'toArray', 'moveTo', 'arcTo', 'closePath', 'cm.path'],
  docs: ['repo/docs/path.md', 'repo/docs/shape.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
