// quickdraw example: Shape Zoo
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shape Zoo',
  summary:
    'Every geo kind in every fill: rectangle to cloud, none, semi, solid and pattern. The whole zoo cycles through the four dash styles with setStyle on a selection, and the hand-drawn style re-seeds its wobble from fresh ids.',
  section: 'Highlights',
  tags: ['GEO_IDS', 'FILL_IDS', 'DASH_IDS', 'selectAll', 'setStyle', 'geo'],
  docs: [
    'repo/apps/docs/content/headless.mdx',
    'repo/README.md',
    'repo/CHANGELOG.md',
    'repo/packages/core/src/shapes.js',
    'repo/packages/core/src/geometry.js',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
