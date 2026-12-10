// crashcat example: Force at a Position
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Force at a Position",
  summary:
    "Three floating rods feel the same push: at the centre of mass it only translates, at an end it also spins (addForceAtPosition), and a pure addTorque only spins.",
  section: "Rigid Bodies",
  tags: ["rigidBody.addForce", "rigidBody.addForceAtPosition", "rigidBody.addTorque"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
