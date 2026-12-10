// crashcat example: Changing the Object Layer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Changing the Object Layer",
  summary:
    "Balls fall onto a shelf and on to the floor; a ball that touches the shelf is moved to a layer that no longer collides with it and falls through.",
  section: "Rigid Bodies",
  tags: ["rigidBody.setObjectLayer", "enableCollision"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
