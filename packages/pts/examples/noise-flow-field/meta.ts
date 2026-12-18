// pts example: Noise Flow Field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Noise Flow Field',
  summary:
    'Four hundred particles ride the angles of a Perlin noise field that slowly drifts, leaving colour trails, and they swerve around the pointer. Create.noisePts builds the field and Noise.step moves it.',
  section: 'Highlights',
  tags: ['Create.noisePts', 'Noise.step', 'Noise.noise2D', 'Create.gridPts', 'Pt.toAngle', 'space.refresh'],
  docs: ['repo/guide/md/_0400_Op.md', 'repo/docs.md', 'repo/src/Create.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
