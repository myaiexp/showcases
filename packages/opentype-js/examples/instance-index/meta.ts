// opentype-js example: Find the instance
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Find the instance",
  summary:
    "getInstanceIndex(coordinates) returns the named instance whose coordinates match exactly, or -1; sweeping wght shows which values hit one.",
  section: "Variation",
  tags: ["Font.variation.getInstanceIndex","Font.variation.getInstance","fvar","variation"],
  docs: ["repo/README.md","repo/src/variation.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
