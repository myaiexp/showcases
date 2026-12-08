// quickdraw example: Geo Kinds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Geo Kinds',
  summary:
    'setGeoKind chooses what the geo tool draws: rectangle, ellipse, triangle, diamond, hexagon, star or cloud. A scripted pointer drags one of each, and in the full view a select of your own picks the kind.',
  section: 'Headless & custom UI',
  tags: ['setGeoKind', 'GEO_IDS', 'geoKind', 'geo tool'],
  docs: ['repo/apps/docs/content/headless.mdx', 'repo/packages/core/types/index.d.ts', 'repo/packages/core/src/editor.js'],
  provenance: 'pure',
  added: '2026-12-08',
});
