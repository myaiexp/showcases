// tegaki example: exportSVG with Embedded Fonts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "exportSVG with Embedded Fonts",
  summary:
    "exportSVG() is toSVG that also embeds the fonts the file's text needs as data URIs, so characters drawn from the fallback font (the star here) look the same anywhere. Behind a button, it makes the file, shows it as an img and offers a download link, next to the size toSVG() alone would give.",
  section: "SVG export",
  tags: ["engine.exportSVG","toSVG","fallback glyphs","Blob"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
