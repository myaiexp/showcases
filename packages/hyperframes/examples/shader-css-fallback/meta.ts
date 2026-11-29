// hyperframes example: CSS fallback transition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CSS fallback transition',
  summary:
    'A transition entry without a shader name is a CSS crossfade: the two scenes still go through HyperShader.init(), which fades one out and the other in over the same GSAP timeline, with no WebGL texture capture at all. It is also what you get when WebGL is unavailable.',
  section: 'Shader transitions',
  tags: ['HyperShader.init','transitions','shader (optional)','crossfade','gsap.timeline'],
  docs: [
    'repo/docs/packages/shader-transitions.mdx',
    'repo/packages/shader-transitions/README.md'
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
