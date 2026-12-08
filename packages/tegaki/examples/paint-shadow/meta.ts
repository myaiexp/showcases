// tegaki example: Paint Hook: Shadow
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Paint Hook: Shadow",
  summary:
    "A paint hook gets each stroke and a next function that paints it the way the rest of the chain would. The docs' shadow calls next twice, first on a shifted blue copy and then on the stroke itself; a slider moves the shadow.",
  section: "Writing plugins",
  tags: ["paint","next","TegakiStrokePaintContext"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
