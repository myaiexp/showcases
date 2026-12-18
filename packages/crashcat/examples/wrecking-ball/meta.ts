// crashcat example: Wrecking ball
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Wrecking ball',
  summary:
    'A 17-tonne ball hangs from a crane arm on one distance constraint; pulled back and let go, it swings into a running-bond wall of loose bricks.',
  section: 'Highlights',
  tags: ['distanceConstraint.create', 'sphere.create', 'density', 'box.create'],
  docs: ['repo/README.md', 'repo/src/constraints/distance-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
