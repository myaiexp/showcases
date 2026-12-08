// tegaki example: Variation Seed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Variation Seed",
  summary:
    "The seed option fixes how variationPlugin strays: the same number draws the same text every time, another number draws another version, and 'random' picks a fresh one. The random pane reads its pick back from engine.seed so you can pin it.",
  section: "Style plugins",
  tags: ["variationPlugin","seed","random","engine.seed"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
