// g2 example: Array channels: a waterfall
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Array channels: a waterfall",
  summary:
    'Monthly profit as floating bars. y takes two fields, end and start, so each bar spans from one to the other, and color is a function that sorts rows into three groups.',
  section: "Core Concepts",
  tags: ['encode', 'y', 'y1', 'array', 'function', 'color'],
  docs: [
    'repo/site/docs/manual/core/encode.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
