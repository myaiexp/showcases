// tegaki example: Kanji Practice Sheet
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Kanji Practice Sheet',
  summary:
    'Klee One writes 花火大会 in stroke order on a practice sheet that one underlay plugin draws: a square with a dashed cross per character, laid out from each stroke’s place and glyph advance, the whole character in grey to trace, and every stroke’s number at its first point, turning red as the pen reaches it.',
  section: 'Highlights',
  tags: ['underlay', 'bounds', 'place', 'strokeIndex', 'entryIndex', 'StrokePath.pointAt', 'letter-spacing', 'tegaki/fonts/klee-one'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/website/src/content/docs/guides/generating.mdx',
    'repo/packages/website/src/content/docs/getting-started.mdx',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
