// pts example: SVG Export
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'SVG Export',
  summary:
    'The markup of the current frame, from SVGSpace.toSVG, is printed under a spinning polygon twice a second. A switch gives one element per shape. Nothing is downloaded.',
  section: 'SVG',
  tags: ['SVGSpace.toSVG', 'SVGForm'],
  docs: ['repo/guide/md/_0500_Space.md', 'repo/docs.md', 'repo/src/Svg.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
