// charming example: A custom transform function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A custom transform function",
  summary:
    "Any function called with the flow, the appended values and the extra arguments to flow.transform is a transform, and it returns the new values. snap rounds every x and y to a grid size passed as a parameter. Wandering points are drawn faint where they really are and bright where snap puts them.",
  section: "Transform",
  tags: ["flow.transform", "custom transform", "params"],
  docs: ["repo/docs/transform.md", "repo/docs/flow.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
