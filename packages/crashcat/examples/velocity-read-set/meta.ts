// crashcat example: Reading and Setting Velocity
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Reading and Setting Velocity",
  summary:
    "A ball is shot sideways with setLinearVelocity and a cylinder is spun with setAngularVelocity, while the caption reads both velocities back from motionProperties.",
  section: "Rigid Bodies",
  tags: ["rigidBody.setLinearVelocity", "rigidBody.setAngularVelocity", "motionProperties.linearVelocity"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/body/motion-properties.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
