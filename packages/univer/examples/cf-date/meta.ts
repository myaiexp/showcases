// univer example: Date period rules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Date period rules",
  summary: "whenDate takes a period from ConditionFormatTimePeriodOperatorEnum, such as today or last7Days, and highlights the matching dates. The dates are made relative to today.",
  section: "Conditional formatting",
  tags: ['whenDate', 'ConditionFormatTimePeriodOperatorEnum', 'setNumberFormat'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/conditional-formatting-md.md',
    'pages/docs-univer-ai/reference/facade/conditional-formatting-builder-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
