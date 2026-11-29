// charming example: scaleLog against scaleLinear
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "scaleLog against scaleLinear",
  summary:
    "cm.scaleLog takes the logarithm of its input before mapping, so each power of ten gets the same width. A value grows exponentially from 1 to 1000 and back; on the linear axis it races out of sight and crawls at the start, while on the log axis the same growth is a steady glide.",
  section: "Scale",
  tags: ["cm.scaleLog", "cm.scaleLinear", "domain", "range"],
  docs: ["repo/docs/scale.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
