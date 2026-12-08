// melonjs example: referenceSpace: Local Versus World Particles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'referenceSpace: Local Versus World Particles',
  summary:
    'With referenceSpace local a moving emitter carries its whole cloud along, which suits a torch; world leaves particles where they were emitted, which makes a trail of smoke or exhaust. Two emitters on the same path show the difference.',
  section: 'Particles and trails',
  tags: ['ParticleEmitter', 'referenceSpace', 'local', 'world', 'Tween', 'autoDestroyOnComplete'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-particles-and-trails/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
