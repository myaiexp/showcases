// tegaki example: A Plugin's svg Hook
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A Plugin's svg Hook",
  summary:
    "Painting hooks do not reach an exported SVG, but a plugin's svg hook adds to the file. This plugin's canvas shadow is made in ink, and its svg hook adds a matching feDropShadow filter with defs and ink; a toggle removes the hook and the exported file loses the shadow.",
  section: "SVG export",
  tags: ["svg","TegakiSvgContext","ink","defs","region"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/types.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
