// crashcat example: Plinko board
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plinko board',
  summary:
    'Balls limited to two translation axes and one rotation axis bounce down eleven rows of pegs and stack up in bins as a bell curve.',
  section: 'Highlights',
  tags: ['dof', 'allowedDegreesOfFreedom', 'cylinder.create', 'rigidBody.remove'],
  docs: ['repo/README.md', 'repo/src/body/dof.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
