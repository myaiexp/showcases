// tegaki example: Paint Hook: Drying Ink
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Paint Hook: Drying Ink",
  summary:
    "A paint hook can pass style as a function of draw progress. Here frame.time minus the moment the pen passed each point is the ink's age, so fresh ink is a wet blue and fades to dark as it dries; a slider sets the drying time.",
  section: "Writing plugins",
  tags: ["paint","frame.time","stroke.start","InkStyle"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/lib/paintStroke.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
