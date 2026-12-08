// melonjs example: Refraction with screen_texture
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Refraction with screen_texture',
  summary:
    'A ShaderEffect whose sampler is annotated : screen_texture reads everything drawn so far; screen_uv is the fragment position in that capture. A lens sprite bends the scene behind it.',
  section: 'Effects and shaders',
  tags: ['ShaderEffect', 'screen_texture', 'screen_uv', 'noise_uv', 'setUniform'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
