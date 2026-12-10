// crashcat example: KCC: Inner Rigid Body
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'KCC: Inner Rigid Body',
  summary:
    "A character with an inner rigid body walks back and forth: falling balls bounce off it and a turret's ray hits it, because kcc.add gave it a presence in the physics world that a plain kinematic character does not have.",
  section: 'Character Controllers',
  tags: ['kcc.add', 'kcc.remove', 'KCCSettings.innerRigidBody', 'KCC.innerRigidBodyId', 'castRay'],
  docs: ['repo/README.md', 'repo/src/character/kcc.ts', 'repo/README.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
