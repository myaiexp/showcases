// crashcat example: Sleeping piles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sleeping piles",
  summary:
    "Stacks of resting crates fall asleep and drop out of the active body count; a rolling ball wakes only the ones it hits. With allowSleeping off, every crate costs time every step.",
  section: "Optimization",
  tags: ["allowSleeping", "world.bodies.activeBodyCount", "body.sleeping"],
  docs: ["repo/README.md", "repo/src/body/sleep.ts", "repo/src/body/bodies.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
