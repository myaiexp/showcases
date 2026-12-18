// crashcat example: Newton's cradle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Newton's cradle",
  summary:
    'Five heavy balls hang from a bar on V-shaped distance constraints; with restitution 1, no friction and no damping, lifting one or more sends the same number flying out the far side.',
  section: 'Highlights',
  tags: ['distanceConstraint.create', 'restitution', 'MaterialCombineMode.MAX', 'linearDamping', 'rigidBody.setPosition'],
  docs: ['repo/README.md', 'repo/src/constraints/distance-constraint.ts', 'repo/src/world-settings.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
