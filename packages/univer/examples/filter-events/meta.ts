// univer example: Cancel a filter change
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cancel a filter change",
  summary: "SheetBeforeRangeFilter fires before criteria change and sets params.cancel to veto it; SheetRangeFiltered fires after. The card tries two changes and the guard blocks one.",
  section: "Filter",
  tags: ['addEvent', 'SheetBeforeRangeFilter', 'SheetRangeFiltered', 'params.cancel'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/filter-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
