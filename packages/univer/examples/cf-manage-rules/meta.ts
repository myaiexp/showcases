// univer example: Read, update and delete rules
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Read, update and delete rules",
  summary: "getConditionalFormattingRules() lists a sheet's rules; setConditionalFormattingRule replaces one by cfId, deleteConditionalFormattingRule removes one and clearConditionalFormatRules removes all. The card runs through them.",
  section: "Conditional formatting",
  tags: ['getConditionalFormattingRules', 'setConditionalFormattingRule', 'deleteConditionalFormattingRule', 'clearConditionalFormatRules', 'cfId'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/conditional-formatting-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
