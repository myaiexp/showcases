// pts showcase: Shatter
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Shatter',
  summary:
    'A window pane to break. A tap seeds Voronoi cracks, each standing shard is cut to its cells with Path.intersect, and the pieces nearest the blow become verlet Bodies that fall, tumble and pile up on the floor. Reglaze to start again.',
  tags: ['Create.delaunay', 'Delaunay.voronoi', 'Create.radialPts', 'Create.sampling', 'Path.intersect', 'Polygon.area', 'Body.fromGroup', 'World', 'Color.oklch'],
  docs: [
    'repo/docs.md',
    'repo/src/Create.ts',
    'repo/src/Op.ts',
    'repo/src/_path.ts',
    'repo/src/Physics.ts',
    'repo/src/Color.ts',
    'repo/src/Num.ts',
    'repo/guide/md/_0300_Group.md',
  ],
  added: '2026-12-19',
});
