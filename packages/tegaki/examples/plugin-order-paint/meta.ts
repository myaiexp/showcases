// tegaki example: Later Paint Plugin Wins
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Later Paint Plugin Wins",
  summary:
    "Plugins run in the order listed and for paint the later one wins, so the same two gradients give a rainbow stroke or a smooth sweep depending on which comes last. Two panes list them in opposite orders.",
  section: "Style plugins",
  tags: ["plugins","strokeGradientPlugin","globalGradientPlugin"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
