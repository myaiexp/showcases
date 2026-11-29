// hyperframes example: Glitch transition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Glitch transition',
  summary:
    'Digital glitch with block displacement and scanlines. Two full-frame scenes sit on one GSAP timeline, and HyperShader.init() captures them as textures and draws the "glitch" shader over the cut at 2.4 s for 0.8 s, so scrubbing through it lands on the same frame every time.',
  section: 'Shader transitions',
  tags: ['HyperShader.init', 'glitch', 'SHADER_NAMES', 'transitions', 'gsap.timeline', 'data-start'],
  docs: [
    'repo/docs/packages/shader-transitions.mdx',
    'repo/packages/shader-transitions/README.md',
    'repo/docs/guides/claude-design-hyperframes.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
