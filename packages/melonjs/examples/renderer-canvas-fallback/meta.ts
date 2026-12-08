// melonjs example: The Canvas Fallback: What Still Works
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The Canvas Fallback: What Still Works',
  summary:
    'Pinned to video.CANVAS, sprites, text, additive blending and Light2d glow still draw, while a ShaderEffect stays disabled and every method of it is a no-op; the load-bearing carrier is guarded with effect.enabled and a plain fallback, and setBlendMode reports the mode it applied.',
  section: 'Renderer backends',
  tags: ['video.CANVAS', 'renderer', 'ShaderEffect', 'enabled', 'shaderLanguage', 'setBlendMode', 'Light2d', 'VignetteEffect'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-renderer-backends/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
