// univer example: Stop if true
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stop if true",
  summary: "A matching highlight rule with stopIfTrue: true suppresses lower-priority rules for that cell, even when it sets no style. The toggle flips it: with it on, 90 is bold without the green background.",
  section: "Conditional formatting",
  tags: ['addConditionalFormattingRule', 'stopIfTrue', 'whenNumberGreaterThanOrEqualTo'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/conditional-formatting-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
