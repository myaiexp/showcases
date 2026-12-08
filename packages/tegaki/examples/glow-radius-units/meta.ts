// tegaki example: Glow Radius: em or px
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Glow Radius: em or px",
  summary:
    "glowPlugin's radius is a length: a bare number is em and grows with the text, a string like '12px' stays fixed. Two panes share one font-size slider so you can watch the em glow swell while the px glow does not.",
  section: "Style plugins",
  tags: ["glowPlugin","radius","em","px"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
