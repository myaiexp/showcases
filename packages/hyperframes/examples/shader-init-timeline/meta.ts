// hyperframes example: init() returns the timeline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'init() returns the timeline',
  summary:
    'Leave out the timeline option and HyperShader.init() makes a paused GSAP timeline, wires the whip-pan transition into it and returns it. The scene tweens are then added to that timeline and it is registered on window.__timelines, the shortest way to write a transitions-first film.',
  section: 'Shader transitions',
  tags: ['HyperShader.init','return value','whip-pan','window.__timelines','gsap.timeline'],
  docs: [
    'repo/docs/packages/shader-transitions.mdx',
    'repo/packages/shader-transitions/README.md'
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
