// crashcat example: KCC: Moving Platforms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'KCC: Moving Platforms',
  summary:
    "Two characters stand on two kinematic platforms that slide back and forth; the left one adds the ground velocity to its own velocity and rides along, the right one does not and is left behind.",
  section: 'Character Controllers',
  tags: ['kcc.ground', 'GroundInfo.velocity', 'rigidBody.moveKinematic', 'kcc.updateGroundVelocity', 'kcc.update'],
  docs: ['repo/README.md', 'repo/src/character/kcc.ts', 'repo/src/body/rigid-body.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
