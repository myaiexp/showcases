// univer example: Rule priority
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Rule priority",
  summary: "Rules apply in priority order, so when two rules style the same cell the higher one wins. moveConditionalFormattingRule(cfId, toCfId, 'before') reorders them, and the colours swap.",
  section: "Conditional formatting",
  tags: ['moveConditionalFormattingRule', 'getConditionalFormattingRules', 'cfId'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/conditional-formatting-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
