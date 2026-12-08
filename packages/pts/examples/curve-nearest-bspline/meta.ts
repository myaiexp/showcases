// pts example: Nearest-Points B-Spline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Nearest-Points B-Spline',
  summary:
    'The pointer picks its ten nearest points out of a random cloud, Geom.sortEdges orders them around it, and a closed Curve.bspline wraps them in a smooth blob that follows the pointer.',
  section: 'Curve',
  tags: ['Curve.bspline', 'Geom.sortEdges', 'Create.distributeRandom', 'Pt.magnitudeSq'],
  docs: ['repo/docs.md', 'repo/guide/md/_0400_Op.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
