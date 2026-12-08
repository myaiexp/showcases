// tegaki example: toSVG: Animated, Loop, Static
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "toSVG: Animated, Loop, Static",
  summary:
    "engine.toSVG(options) serialises what the canvas draws into an SVG string. Animated plays once with SMIL, loop repeats with CSS keyframes and static is the finished artwork; each is shown as an img from a blob URL that is revoked when it changes.",
  section: "SVG export",
  tags: ["engine.toSVG","animated","loop","TegakiSvgOptions"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
