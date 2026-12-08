// melonjs example: Custom Dual-Language ShaderEffect
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Dual-Language ShaderEffect',
  summary:
    'A ShaderEffect built from a GLSL and a WGSL fragment body with the same uniform names: setUniform feeds whichever backend is live and setTime drives uTime. This one ripples and recolours a sprite.',
  section: 'Effects and shaders',
  tags: ['ShaderEffect', 'glsl', 'wgsl', 'setUniform', 'setTime', 'uniform'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
