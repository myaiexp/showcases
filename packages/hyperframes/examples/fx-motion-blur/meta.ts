// hyperframes example: Motion blur
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Motion blur',
  summary:
    'Three bars whip across the frame in under half a second, and data-motion-blur on the root smears them along their path with a 360 degree shutter. Nothing in the timeline changes; the runtime reads where each mover was across the shutter interval and blurs it, in the preview and in renders.',
  section: 'Effects',
  tags: ['data-motion-blur', 'data-motion-blur-shutter', 'shutter angle', 'gsap.fromTo', 'power4.out'],
  docs: [
    'repo/docs/guides/motion-blur.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
