// g2 example: A view with layered marks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A view with layered marks",
  summary:
    'Bars and a line sharing one view. data, encode and scale set on the view reach every child, and each child can override or add to them.',
  section: "Core Concepts",
  tags: ['view', 'children', 'data', 'encode', 'scale', 'interval', 'line'],
  docs: [
    'repo/site/docs/manual/core/view.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
