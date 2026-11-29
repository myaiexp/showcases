// hyperframes example: Attach to an existing timeline
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Attach to an existing timeline',
  summary:
    'When the composition already owns an animation sequence, pass its GSAP timeline to HyperShader.init({ timeline }). The scene tweens stay exactly as written and the cinematic-zoom transition is added on top, so the headlines keep moving underneath the zoom blur.',
  section: 'Shader transitions',
  tags: ['HyperShader.init','timeline option','cinematic-zoom','gsap.timeline','window.__timelines'],
  docs: [
    'repo/docs/packages/shader-transitions.mdx',
    'repo/packages/shader-transitions/README.md'
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
