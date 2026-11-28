// g2 example: Reading a chart's scales
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Reading a chart's scales",
  summary:
    'After rendering, getScaleByChannel returns the live scale of a channel. The log lists each scale\'s type, domain and range, which are the values G2 worked out from the data.',
  section: "Core Concepts",
  tags: ['getScale', 'getScaleByChannel', 'getCoordinate'],
  docs: [
    'repo/site/docs/manual/api/index.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
