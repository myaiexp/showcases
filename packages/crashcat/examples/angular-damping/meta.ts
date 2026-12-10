// crashcat example: Angular Damping
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Angular Damping",
  summary:
    "Four floating plates are set spinning at the same rate with angularDamping 0, 0.5, 1.5 and 4; the higher the damping the sooner they stop.",
  section: "Rigid Bodies",
  tags: ["angularDamping", "rigidBody.setAngularVelocity"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/body/motion-properties.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
