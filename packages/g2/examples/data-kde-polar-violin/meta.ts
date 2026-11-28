// g2 example: Polar violins from kde and boxplot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Polar violins from kde and boxplot",
  summary:
    'Density shapes and violin boxplots layered in a polar coordinate, one spoke per measurement. Both marks share the species series and the kde result.',
  section: "Data",
  tags: ['data', 'transform', 'kde', 'density', 'boxplot', 'violin', 'polar'],
  docs: [
    'repo/site/docs/manual/core/data/kde.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
