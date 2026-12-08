// tegaki example: onChangeTimeline Log
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "onChangeTimeline Log",
  summary:
    "onChangeTimeline fires whenever the engine recomputes its timeline: first load, a new text, a new font, and again once harfbuzz shaping resolves. A log lists each call with its total duration so you can see why one edit can fire twice.",
  section: "Timeline",
  tags: ["onChangeTimeline","Timeline","engine.duration"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
