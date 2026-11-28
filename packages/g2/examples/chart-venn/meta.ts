// g2 example: Venn diagram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Venn diagram',
  summary:
    'Three overlapping audiences drawn by a path mark whose data goes through the venn transform, which solves circle sizes and positions from set sizes; elementHighlight fades the other regions.',
  section: 'Chart Gallery',
  tags: ['path', 'venn', 'encode.d', 'state.inactive', 'elementHighlight'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/venn.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
