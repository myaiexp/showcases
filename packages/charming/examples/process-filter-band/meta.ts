// charming example: filter: keep only a scanning band
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "filter: keep only a scanning band",
  summary:
    "cm.filter keeps the data for which its callback returns true. A cloud of drifting dots is drawn twice from the same data: dim in full, and bright after a filter that keeps only those inside a band sweeping across the pane. The filtered flow draws fewer shapes, not the same shapes hidden.",
  section: "Process",
  tags: ["cm.filter", "flow.process", "flow.data"],
  docs: ["repo/docs/process.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
