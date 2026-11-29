// charming example: A custom process function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A custom process function",
  summary:
    "Any function with the signature (flow, groups, ...params) is a process. lastN keeps the final n data of each group, and the n given to flow.process arrives as a parameter. A history of pointer positions grows forever, and lastN turns it into a comet tail of fixed length; the full view has a slider for n.",
  section: "Process",
  tags: ["flow.process", "custom process", "params"],
  docs: ["repo/docs/process.md", "repo/docs/flow.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
