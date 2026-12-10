// crashcat example: Setting Position and Rotation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Setting Position and Rotation",
  summary:
    "A cube is moved with setPosition, a second turned with setQuaternion, and a falling ball is teleported back with setTransform.",
  section: "Rigid Bodies",
  tags: ["rigidBody.setPosition", "rigidBody.setQuaternion", "rigidBody.setTransform"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
