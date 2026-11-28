// g2 example: A tooltip drawn by a custom render function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A tooltip drawn by a custom render function",
  summary:
    'A penguin scatter whose tooltip body comes from a render function that builds a small DOM card from the hovered items, styled by the example\'s own CSS.',
  section: "Chart Component",
  tags: ['tooltip.items', 'render', 'css', 'valueFormatter'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/component/tooltip.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
