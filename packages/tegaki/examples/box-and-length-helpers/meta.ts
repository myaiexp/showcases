// tegaki example: unionBoxes, expandBox and lengthToPx
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "unionBoxes, expandBox and lengthToPx",
  summary:
    "unionBoxes joins the ink boxes of every stroke, expandBox grows the result by pixels, and lengthToPx turns a length such as '0.3em' or '20px' into those pixels for the font size. Type a length and an underlay draws the padded box; parseLength reports how it was read.",
  section: "Helpers",
  tags: ["unionBoxes","expandBox","lengthToPx","parseLength","bounds"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/createPlugin.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
