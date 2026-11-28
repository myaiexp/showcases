// g2 example: Function encoding for a multi-axis chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Function encoding for a multi-axis chart",
  summary:
    'Bars and a line on separate y axes. Function encodings such as color: () => "waiting" give each layer its own legend entry, and independent scales keep the axes apart.',
  section: "Core Concepts",
  tags: ['encode', 'function', 'color', 'series', 'independent', 'view'],
  docs: [
    'repo/site/docs/manual/core/encode.en.md',
    'repo/site/docs/manual/core/view.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
