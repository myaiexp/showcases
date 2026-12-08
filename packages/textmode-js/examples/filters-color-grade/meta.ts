// textmode-js example: Colour-grading filters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colour-grading filters',
  summary:
    'A moving scene of glyph shapes passes through one of seven colour-adjustment filters from textmode.filters.js: brightness, contrast, saturation, hueRotate, grayscale, sepia or invert. A menu picks the filter and a slider sets its amount.',
  section: 'Filters',
  tags: ['FiltersPlugin', 'filter', 'brightness', 'contrast', 'saturation', 'hueRotate', 'grayscale', 'sepia', 'invert'],
  docs: ['repo/docs/filters.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
