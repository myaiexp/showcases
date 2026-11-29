// charming example: push: an emitter adds data each frame
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "push: an emitter adds data each frame",
  summary:
    "cm.push appends a value to each group, or the result of a function called per group. Because a flow's group is the array you passed to data, pushing grows your own list, which makes an emitter a single process call. An emitter circles the pane shedding embers; push adds one per frame, each ages and moves, and eachRight retires the old ones.",
  section: "Process",
  tags: ["cm.push", "cm.each", "cm.eachRight", "flow.process", "emitter"],
  docs: ["repo/docs/process.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
