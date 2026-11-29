// hyperframes example: Flash through white transition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Flash through white transition',
  summary:
    'A flash to white, then the next scene is revealed. Two full-frame scenes sit on one GSAP timeline, and HyperShader.init() captures them as textures and draws the "flash-through-white" shader over the cut at 2.4 s for 0.8 s, so scrubbing through it lands on the same frame every time.',
  section: 'Shader transitions',
  tags: ['HyperShader.init', 'flash-through-white', 'SHADER_NAMES', 'transitions', 'gsap.timeline', 'data-start'],
  docs: [
    'repo/docs/packages/shader-transitions.mdx',
    'repo/packages/shader-transitions/README.md',
    'repo/docs/guides/claude-design-hyperframes.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
