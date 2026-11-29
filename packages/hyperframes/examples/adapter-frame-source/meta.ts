// hyperframes example: Frame source canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Frame source canvas',
  summary:
    'A canvas of forty-four sine ribbons is drawn by one function of the clip\'s source time and registered with window.__hyperframes.registerFrameSource, with no GSAP timeline and data-no-timeline on the host. HyperFrames calls render(sourceTime) for every seek and owns the clock, so repeated and out-of-order times give the same frame.',
  section: 'Frame adapters',
  tags: ['registerFrameSource', 'render(sourceTime)', 'ready', 'dispose', 'data-no-timeline', 'canvas 2D'],
  docs: [
    'repo/docs/guides/frame-sources.md',
    'repo/docs/concepts/frame-adapters.mdx',
    'repo/docs/concepts/determinism.mdx',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
