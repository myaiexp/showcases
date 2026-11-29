// charming example: map: turning data into new data
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "map: turning data into new data",
  summary:
    "cm.map replaces every datum with whatever the callback returns, so the data can change shape before anything is drawn. A list of plain angles becomes objects holding a position, a radius and a colour, and append then reads those fields. The two parameters of the curve drift, tracing a rose that keeps reinventing itself.",
  section: "Process",
  tags: ["cm.map", "flow.process", "flow.data"],
  docs: ["repo/docs/process.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
