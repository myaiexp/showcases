// tegaki example: Two Glows Stacked
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Two Glows Stacked",
  summary:
    "Listing glowPlugin twice stacks two glows: a wide coloured one and a tight white one around the same ink. Toggles add or remove each, and the plugins list is rebuilt with engine.update.",
  section: "Style plugins",
  tags: ["glowPlugin","plugins"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
