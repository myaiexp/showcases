// raylib example: Particle swarm
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particle swarm',
  summary: 'Three thousand particles fall toward the cursor under an inverse-square pull and flee when you hold the button, drawn as additive circles coloured by speed.',
  section: 'Shapes',
  tags: ['DrawCircleV', 'BeginBlendMode', 'BLEND_ADDITIVE', 'ColorFromHSV', 'raymath', 'GetMousePosition'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
