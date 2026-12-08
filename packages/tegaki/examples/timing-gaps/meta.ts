// tegaki example: Glyph, Word and Line Gaps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Glyph, Word and Line Gaps",
  summary:
    "The timing option's three pauses: glyphGap between letters, wordGap after a space and lineGap after a line break. Each slider changes only its own pause, and onChangeTimeline reports how long the whole text now takes.",
  section: "Timeline",
  tags: ["timing","glyphGap","wordGap","lineGap","onChangeTimeline"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/lib/timeline.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
