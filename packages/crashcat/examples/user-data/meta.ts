// crashcat example: User Data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "User Data",
  summary:
    "Each body carries a userData object; the readout looks a clicked or randomly chosen body up by id and prints its name and score.",
  section: "Rigid Bodies",
  tags: ["body.userData", "rigidBody.get"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
