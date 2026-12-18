// univer example: Live portfolio
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Live portfolio',
  summary:
    'A ticking stock portfolio: only the Price column is written, and formulas, currency and percent formats, green/red highlight rules, a three-arrow icon set and data bars follow every tick.',
  section: 'Highlights',
  tags: ['setValues', 'setNumberFormat', 'whenNumberGreaterThan', 'setIconSet', 'setDataBar', 'setFrozenRows', 'hideColumns', 'setBorder'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/numfmt-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/guides/sheets/features/conditional-formatting-md.md',
    'pages/docs-univer-ai/reference/facade/conditional-formatting-builder-md.md',
    'pages/docs-univer-ai/reference/facade/enums-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
