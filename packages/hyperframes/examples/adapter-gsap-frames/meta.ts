// hyperframes example: GSAP frame adapter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'GSAP frame adapter',
  summary:
    'createGSAPFrameAdapter wraps a GSAP timeline as a FrameAdapter: init() pauses it, getDurationFrames() is ceil(duration x fps), and seekFrame(n) jumps to n / fps seconds. This custom host steps the adapter through the frames in order, as a renderer does, and lets you jump to any frame, backwards included, to see the same picture each time.',
  section: 'Frame adapters',
  tags: ['createGSAPFrameAdapter', 'FrameAdapter', 'seekFrame', 'getDurationFrames', 'init', 'fps'],
  docs: [
    'repo/packages/core/src/adapters/gsap.ts',
    'repo/packages/core/src/adapters/types.ts',
    'repo/docs/concepts/frame-adapters.mdx',
    'repo/docs/concepts/determinism.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
