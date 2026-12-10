// crashcat example: Position vs Centre of Mass
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Position vs Centre of Mass",
  summary:
    "A lopsided compound tumbles while two markers follow it: white at body.position (the shape origin) and red at body.centerOfMassPosition.",
  section: "Rigid Bodies",
  tags: ["body.position", "body.centerOfMassPosition", "compound.create"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/shapes/compound.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
