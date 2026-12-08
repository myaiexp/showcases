// melonjs example: Toggle an Effect with enabled
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Toggle an Effect with enabled',
  summary:
    'removePostEffect() destroys an effect, so it cannot come back; setting effect.enabled = false switches it off and on again. Two stacked effects (outline and glow) are toggled independently.',
  section: 'Effects and shaders',
  tags: ['enabled', 'addPostEffect', 'removePostEffect', 'OutlineEffect', 'GlowEffect'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-effects-and-shaders/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
