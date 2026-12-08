// pts example: Incircle Sketch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Incircle Sketch',
  summary:
    'The sketch the Get started guide builds in about fifteen lines: a square sheared by Num.cycle, split into four triangles that share the pointer as their third corner, each filled with its incircle.',
  section: 'Get started',
  tags: ['Rectangle.fromCenter', 'Rectangle.corners', 'Group.shear2D', 'Group.segments', 'Triangle.incircle', 'Num.cycle', 'space.pointer'],
  docs: ['repo/guide/md/_0100_Get_started.md', 'repo/docs.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
