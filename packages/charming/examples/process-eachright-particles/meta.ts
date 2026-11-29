// charming example: eachRight: particles with lifespans
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "eachRight: particles with lifespans",
  summary:
    "cm.eachRight walks the data from the last datum to the first, so a callback can splice the current datum out without skipping its neighbour. Each press (a timer in cards) bursts a handful of sparks; every frame eachRight ages them, moves them, and removes the dead ones as it goes.",
  section: "Process",
  tags: ["cm.eachRight", "flow.process", "splice", "lifespan"],
  docs: ["repo/docs/process.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
