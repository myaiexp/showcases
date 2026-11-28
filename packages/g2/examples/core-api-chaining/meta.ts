// g2 example: API chaining against options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "API chaining against options",
  summary:
    'One bar chart declared two ways: a single options object, or the chained calls interval().data().encode().axis(). Both produce the same spec; switch to redraw.',
  section: "Core Concepts",
  tags: ['options', 'interval', 'data', 'encode', 'axis', 'scale'],
  docs: [
    'repo/site/docs/manual/core/configuration.en.md',
    'repo/site/docs/manual/api/index.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
