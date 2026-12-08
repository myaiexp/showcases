// univer example: Formula rule
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Formula rule",
  summary: "whenFormulaSatisfied highlights a cell when a formula, written for the top-left cell of the range, is true. =$B2>$C2 colours the whole row where Actual beats Target.",
  section: "Conditional formatting",
  tags: ['whenFormulaSatisfied', 'setRanges', 'setBackground'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/conditional-formatting-md.md',
    'pages/docs-univer-ai/reference/facade/conditional-formatting-builder-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
