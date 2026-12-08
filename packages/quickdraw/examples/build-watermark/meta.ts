// quickdraw example: buildWatermark
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "buildWatermark",
  summary:
    "A bare Editor on a div with no toolbar, and the corner mark added with buildWatermark(editor) and removed with its own remove(). A toggle switches it.",
  section: "The corner mark",
  tags: ["Editor", "buildWatermark", "watermark"],
  docs: [
    "repo/apps/docs/content/watermark.mdx",
    "repo/apps/docs/content/headless.mdx",
    "repo/packages/core/src/index.js"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
