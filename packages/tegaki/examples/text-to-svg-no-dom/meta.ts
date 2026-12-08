// tegaki example: textToSvg Without a DOM
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "textToSvg Without a DOM",
  summary:
    "textToSvg(text, bundle, options) returns an animated SVG string with no engine, no canvas and no container, which is what the command line runs. A text box, a mode select and two plugins feed it, and the result is just an img fed by a blob URL.",
  section: "SVG export",
  tags: ["textToSvg","TextToSvgOptions","taperPlugin","glowPlugin"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/website/src/content/docs/guides/cli.mdx',
    'repo/packages/renderer/src/lib/textToSvg.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
