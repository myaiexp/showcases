// phaser example: SpriteGPULayer Swarm
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'SpriteGPULayer Swarm',
  summary:
    'One SpriteGPULayer draws thousands of members in a single draw call. Each member carries its own GPU-side animation (wave, spin, pulse and tint) set once when it is added.',
  section: 'v4 Rendering',
  tags: ['add.spriteGPULayer', 'addMember', 'MemberAnimation', 'tintBlend', 'ease'],
  docs: ['repo/skills/v4-new-features/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
