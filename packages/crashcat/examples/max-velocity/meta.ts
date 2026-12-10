// crashcat example: Maximum Velocities
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Maximum Velocities",
  summary:
    "Balls shot at 40 m/s with maxLinearVelocity 5, 15 and 40 travel at their cap; the spinning plates are held to maxAngularVelocity the same way.",
  section: "Rigid Bodies",
  tags: ["maxLinearVelocity", "maxAngularVelocity"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
