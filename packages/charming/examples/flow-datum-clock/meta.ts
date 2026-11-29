// charming example: One datum: a clock
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "One datum: a clock",
  summary:
    "flow.datum(x) is flow.data([x]) for a single value. A Date is bound once and three links read their end points from it, one each for the hour, minute and second hand, while sixty tick circles come from an ordinary data call on the same root. In cards time runs thirty times faster.",
  section: "Flow",
  tags: ["flow.datum", "flow.data", "cm.group", "cm.link", "cm.circle"],
  docs: ["repo/docs/flow.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
