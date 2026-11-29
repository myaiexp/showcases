// charming example: Process, append, transform
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Process, append, transform",
  summary:
    "A drawing has three stages and a flow method for each. process prepares the data (filter drops points below a moving threshold), append binds the survivors to circles and computes raw attributes, and transform maps those raw values onto the canvas. The domain is fixed so you can watch points leave as the threshold sweeps.",
  section: "Flow",
  tags: ["flow.process", "flow.append", "flow.transform", "cm.filter", "cm.mapPosition", "cm.mapAttrs"],
  docs: ["repo/docs/flow.md", "repo/docs/process.md", "repo/docs/transform.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
