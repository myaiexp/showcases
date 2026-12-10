// crashcat example: Gravity Factor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Gravity Factor",
  summary:
    "Balls with gravityFactor 0, 0.25, 1 and 2 are released from the same height and fall at very different rates.",
  section: "Rigid Bodies",
  tags: ["gravityFactor", "motionProperties.gravityFactor"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/body/motion-properties.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
