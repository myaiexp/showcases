// crashcat example: Slow motion from the wrong scale
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Slow motion from the wrong scale",
  summary:
    "The same tower built in metres and in pixels at 50 px per metre, drawn the same size: under the same gravity the pixel tower is fifty-metre boxes and falls in slow motion.",
  section: "Common Mistakes",
  tags: ["box.create", "halfExtents", "worldSettings.gravity"],
  docs: ["repo/README.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
