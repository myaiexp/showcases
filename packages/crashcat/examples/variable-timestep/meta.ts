// crashcat example: Variable time step
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Variable time step",
  summary:
    "One updateWorld call per frame with that frame's delta, at a frame rate you pick: slow frames take big steps and drop balls through a 4 cm shelf, unless the delta is clamped to maxDelta.",
  section: "Physics World",
  tags: ["updateWorld", "deltaTime", "maxDelta"],
  docs: ["repo/README.md", "repo/docs/stepping.ts", "repo/src/update.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
