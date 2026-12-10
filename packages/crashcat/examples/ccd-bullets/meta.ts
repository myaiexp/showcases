// crashcat example: Continuous Collision Detection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Continuous Collision Detection",
  summary:
    "Small balls are fired at a thin wall: DISCRETE bullets pass through it, LINEAR_CAST bullets stop against it.",
  section: "Rigid Bodies",
  tags: ["MotionQuality.LINEAR_CAST", "MotionQuality.DISCRETE"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/body/motion-properties.ts", "repo/src/world-settings.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
