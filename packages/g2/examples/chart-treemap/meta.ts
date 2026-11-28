// g2 example: Treemap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Treemap',
  summary:
    'The flare software package as nested rectangles: the treemap mark builds the hierarchy from dotted names with layout.path, tiles it with treemapBinary and colours by top-level package.',
  section: 'Chart Gallery',
  tags: ['treemap', 'layout.path', 'layout.tile', 'paddingInner', 'encode.value'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/treemap.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
