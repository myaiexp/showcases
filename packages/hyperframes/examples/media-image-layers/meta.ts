// hyperframes example: Layered images
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Layered images',
  summary:
    'A blurred full-frame picture sits under three framed pictures that fly in, drift and settle. GSAP moves wrapper divs rather than the media elements themselves, as the docs advise, and CSS z-index (not data-track-index, which is display only) decides what covers what.',
  section: 'Media',
  tags: ['img', 'z-index', 'data-track-index', 'wrapper', 'gsap.stagger'],
  docs: [
    'repo/docs/guides/video-components.mdx',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
