// tegaki example: Stagger Glyph Duration
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stagger Glyph Duration",
  summary:
    "Stagger's duration option makes every glyph take exactly that many seconds, scaling all its strokes, instead of the 'auto' time each glyph was recorded with. Three panes compare auto, a quick 0.3s and a slow 1.2s, all advancing by 80%.",
  section: "Timeline",
  tags: ["timing","stagger","duration"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/engine.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
