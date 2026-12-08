// tegaki example: toSVG: Crop, Speed and Hold
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "toSVG: Crop, Speed and Hold",
  summary:
    "toSVG's crop option trims the viewBox to the ink instead of the full canvas box, speed scales the playback and loopHold sets how long a looping file holds the finished text. Two img elements show crop on and off with a dashed outline of each file's box.",
  section: "SVG export",
  tags: ["engine.toSVG","crop","speed","loopHold"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
