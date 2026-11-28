// g2 example: Violin plot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Violin plot',
  summary:
    'Iris measurements per feature and species as violins: a density mark whose data goes through a kde transform, with a boxplot in the violin shape layered on top in the same view.',
  section: 'Chart Gallery',
  tags: ['density', 'kde', 'boxplot', 'shape.violin', 'series'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/violin.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
