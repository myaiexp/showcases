// d3 example: drag.clickDistance: drag or click
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "drag.clickDistance: drag or click",
  summary: "A press that moves less than clickDistance still counts as a click; one that moves further becomes a drag and its click is suppressed. The counters show which gesture won for a short wobble, a longer slide, and your own tries.",
  section: "d3-drag",
  tags: ["drag","drag.clickDistance","drag.on","dragDisable","dragEnable"],
  docs: [
    "repo/docs/d3-drag.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
