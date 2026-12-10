// crashcat example: Overriding the Mass
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Overriding the Mass",
  summary:
    "Three identical boxes are created with mass 5, 50 and 500 kg regardless of their shape's density, then kicked with the same impulse.",
  section: "Rigid Bodies",
  tags: ["RigidBodySettings.mass", "motionProperties.invMass"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/body/mass-properties.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
