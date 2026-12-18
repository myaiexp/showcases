// tsparticles example: Particles tracing a heart outline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particles tracing a heart outline',
  summary:
    'The polygon mask spaces particles evenly along an inline SVG heart path; each one jitters within a few pixels of its spot, and links between neighbours turn the outline into a glowing chain.',
  section: 'Highlights',
  tags: [
    'polygon',
    'polygon.data',
    'polygon.type',
    'polygon.inline.arrangement',
    'polygon.move',
    'polygon.draw',
    'links',
  ],
  docs: [
    'repo/markdown/Options/Plugins/PolygonMask.md',
    'repo/plugins/polygonMask/README.md',
    'repo/markdown/Options/Particles/Links.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
