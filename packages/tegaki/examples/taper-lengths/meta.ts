// tegaki example: Taper Start and End
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Taper Start and End",
  summary:
    "taperPlugin thins each stroke toward its ends, and startLength and endLength set how much of the stroke, as a share from 0 to 1, does the thinning. Two sliders tune the entry and the lift-off independently.",
  section: "Style plugins",
  tags: ["taperPlugin","startLength","endLength"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
