// crashcat example: Collision Groups and Masks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Collision Groups and Masks",
  summary:
    "Red, green and blue balls drop through a sieve: groups and masks built with bitmask.createFlags decide which colours pass the bars and which land.",
  section: "Rigid Bodies",
  tags: ["bitmask.createFlags", "collisionGroups", "collisionMask"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
