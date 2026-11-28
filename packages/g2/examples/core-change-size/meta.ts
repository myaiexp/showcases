// g2 example: chart.changeSize
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "chart.changeSize",
  summary:
    'A fixed-size chart resized in place. changeSize(width, height) redraws it at the new size; sliders in the full view set both.',
  section: "Core Concepts",
  tags: ['changeSize', 'width', 'height', 'autoFit'],
  docs: [
    'repo/site/docs/manual/api/index.en.md',
    'repo/site/docs/manual/core/configuration.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
