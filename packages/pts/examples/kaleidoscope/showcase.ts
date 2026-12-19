// pts showcase: Kaleidoscope
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Kaleidoscope',
  summary:
    'A tube of coloured glass. Beads and shards tumble in a round cell under a gravity that turns as you drag it; one wedge of the cell is cut with Path.intersect and repeated by Group.rotate2D and reflect2D into a jewelled mandala. Pick three to eight mirrors, or pour new glass.',
  tags: ['Group.rotate2D', 'Group.reflect2D', 'Path.intersect', 'World', 'Particle', 'Body.fromGroup', 'Create.radialPts', 'Color.oklch'],
  docs: [
    'repo/docs.md',
    'repo/src/Op.ts',
    'repo/src/Num.ts',
    'repo/src/_path.ts',
    'repo/src/Physics.ts',
    'repo/src/Create.ts',
    'repo/src/Color.ts',
    'repo/guide/md/_0300_Group.md',
  ],
  added: '2026-12-19',
});
