// melonjs example: Blend Modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Blend Modes',
  summary:
    'Setting sprite.blendMode switches how a sprite composites with what is behind it: fixed-function modes such as additive and multiply, and the eight composited ones such as overlay and difference. An engine timer steps through them.',
  section: 'Effects and shaders',
  tags: ['blendMode', 'additive', 'multiply', 'screen', 'overlay', 'difference', 'setBlendMode'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
