// crashcat example: Impulse at a Position
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Impulse at a Position",
  summary:
    "A plank on the floor is hit by one addImpulseAtPosition; the further from the centre the hit lands, the more it spins and the less it slides.",
  section: "Rigid Bodies",
  tags: ["rigidBody.addImpulse", "rigidBody.addImpulseAtPosition"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
