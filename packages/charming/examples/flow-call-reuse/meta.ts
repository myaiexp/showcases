// charming example: Reusing a drawing step with call
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Reusing a drawing step with call",
  summary:
    "flow.call(callback, ...params) runs a function with the flow and returns the flow, so a repeated piece of a pipeline can be named. A fit function applies a position and radius mapping, and two different flows on two renderers both finish with call(fit, padding).",
  section: "Flow",
  tags: ["flow.call", "flow.transform", "cm.mapPosition", "cm.mapAttrs"],
  docs: ["repo/docs/flow.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
