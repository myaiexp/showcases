// tegaki example: paintsDrawnOnly Tint
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "paintsDrawnOnly Tint",
  summary:
    "A plugin that only restyles drawn strokes can be wrapped in paintsDrawnOnly(factory), so the engine skips the pending ones. Two identical tints, one wrapped and one not, count their paint calls on a frame you can freeze with the time slider.",
  section: "Writing plugins",
  tags: ["paintsDrawnOnly","createPlugin","paint"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
