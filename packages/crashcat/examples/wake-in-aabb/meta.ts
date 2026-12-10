// crashcat example: Waking Bodies in a Region
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Waking Bodies in a Region",
  summary:
    "Sleeping boxes hang over a removed floor; wakeInAABB wakes only those inside the highlighted box and they fall, while the rest stay asleep.",
  section: "Rigid Bodies",
  tags: ["rigidBody.wakeInAABB", "body.sleeping"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
