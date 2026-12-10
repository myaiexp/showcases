// crashcat example: Mass from Density
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mass from Density",
  summary:
    "Three identical spheres of different density get the same impulse: the lightest shoots off, the heaviest barely moves. Mass is read back as 1 / invMass.",
  section: "Rigid Bodies",
  tags: ["sphere.create density", "motionProperties.invMass", "rigidBody.addImpulse"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/body/motion-properties.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
