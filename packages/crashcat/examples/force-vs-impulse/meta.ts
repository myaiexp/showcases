// crashcat example: Force vs Impulse
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Force vs Impulse",
  summary:
    "Two frictionless blocks race: one is pushed by addForce every step, the other is given one addImpulse of the matching size. They arrive together.",
  section: "Rigid Bodies",
  tags: ["rigidBody.addForce", "rigidBody.addImpulse"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
