// hyperframes example: Transition duration and ease
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Transition duration and ease',
  summary:
    'Every transition entry takes a duration (default 0.7 s) and a GSAP ease name (default power2.inOut). Here the iris runs for a full second on expo.inOut: it barely moves, snaps open, then settles, which reads as a very different cut from the same shader.',
  section: 'Shader transitions',
  tags: ['TransitionConfig','duration','ease','expo.inOut','sdf-iris','HyperShader.init'],
  docs: [
    'repo/docs/packages/shader-transitions.mdx',
    'repo/packages/shader-transitions/README.md'
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
