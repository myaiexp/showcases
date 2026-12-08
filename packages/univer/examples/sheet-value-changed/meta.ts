// univer example: Watch value changes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Watch value changes',
  summary: 'Event.SheetValueChanged carries the effected ranges after any value change, including formula results. The caption names the ranges that just changed.',
  section: 'Commands and events',
  tags: ['Event.SheetValueChanged', 'effectedRanges', 'getA1Notation'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/general-api-md.md',
    'pages/docs-univer-ai/reference/facade/events-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
