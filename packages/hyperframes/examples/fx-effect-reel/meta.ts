// hyperframes example: Media effects reel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Media effects reel',
  summary:
    'Six media effects on painted pictures, one second each: pixelate, ASCII, halftone, CRT curvature with scanlines, tape damage and kuwahara paint. Each is a number in the effects section of data-color-grading on a plain img, so the original file never changes and the strength can be dialled or removed.',
  section: 'Effects',
  tags: ['data-color-grading', 'effects', 'pixelate', 'ascii', 'halftone', 'crtCurvature', 'tapeDamage', 'kuwahara'],
  docs: [
    'repo/docs/guides/media-effects.mdx',
    'repo/docs/reference/color-grading.mdx',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
