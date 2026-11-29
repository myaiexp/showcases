// hyperframes example: Image slideshow clips
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Image slideshow clips',
  summary:
    'Four painted pictures play back to back as img elements with class clip, data-start and data-duration, each pushed in slowly by GSAP while its caption rises. Image clips default to three seconds, and the runtime shows and hides each one in its own window, so the timeline only animates.',
  section: 'Media',
  tags: ['img', 'class=clip', 'data-start', 'data-duration', 'data-track-index', 'gsap.fromTo'],
  docs: [
    'repo/docs/guides/video-components.mdx',
    'repo/docs/guides/media.mdx',
    'repo/docs/reference/html-schema.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
