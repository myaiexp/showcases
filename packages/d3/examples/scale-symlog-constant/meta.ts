// d3 example: Symlog scale: zero crossing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Symlog scale: zero crossing",
  summary: "scaleSymlog is log-like on both sides of zero yet stays finite and linear near it, with constant setting how wide the linear core is. Values from minus a million to a million fit on one axis.",
  section: "d3-scale",
  tags: ["scaleSymlog","symlog.constant","scaleLinear"],
  docs: [
    "repo/docs/d3-scale/symlog.md",
    "repo/docs/d3-scale/linear.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
