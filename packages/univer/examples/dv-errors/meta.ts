// univer example: Find invalid cells
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Find invalid cells",
  summary: "getAllDataValidationErrorAsync() returns every cell that breaks its rule, with its position, value and rule. The readout lists them and updates as cells are fixed.",
  section: "Data validation",
  tags: ['getAllDataValidationErrorAsync', 'getDataValidationErrorAsync', 'getValidatorStatus'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/data-validation-md.md',
    'pages/docs-univer-ai/reference/facade/data-validation-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
