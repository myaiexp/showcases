// crashcat example: Creating and Removing Bodies
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Creating and Removing Bodies",
  summary:
    "Bodies drop into a pit one by one; once twelve exist the oldest is removed with rigidBody.remove, and its stored id stops resolving.",
  section: "Rigid Bodies",
  tags: ["rigidBody.create", "rigidBody.remove", "rigidBody.get", "body.id"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
