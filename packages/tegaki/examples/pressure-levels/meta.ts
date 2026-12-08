// tegaki example: Pressure 0, 0.5, 1
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Pressure 0, 0.5, 1",
  summary:
    "The pressure option sets how much ink width follows the pen pressure the font records: 1 is as recorded, 0 draws each stroke at its mean width, and in between blends the two. Three panes write the same calligraphic line.",
  section: "Style plugins",
  tags: ["pressure","TegakiEngineOptions"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/website/src/content/docs/guides/rendering.mdx',
    'repo/packages/website/src/content/docs/frameworks/vanilla.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
