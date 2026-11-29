// charming example: derive: computed fields on a copy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "derive: computed fields on a copy",
  summary:
    "cm.derive returns copies of the data with extra fields, each either a constant or a function of the datum, so the original objects are left alone. A fixed grid of {col, row} cells gets a distance to a roaming point, a size and a hue derived from it, and append then reads those fields as plain data.",
  section: "Process",
  tags: ["cm.derive", "flow.process", "flow.data"],
  docs: ["repo/docs/process.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
