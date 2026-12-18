// tsparticles example: A spiral galaxy of orbiting stars
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A spiral galaxy of orbiting stars',
  summary:
    'A circular emitter scatters stars over a disc and an absorber with orbits on binds each one to a circle around the core, so the whole field turns like a galaxy while stars twinkle, fade and renew.',
  section: 'Highlights',
  tags: ['absorbers.orbits', 'absorbers.destroy', 'emitters.shape', 'emitters.startCount', 'life', 'twinkle'],
  docs: [
    'repo/markdown/Options/Plugins/Absorbers.md',
    'repo/markdown/Options/Plugins/Emitters.md',
    'repo/markdown/Options/Plugins/EmittersShapes.md',
    'repo/plugins/emittersShapes/circle/README.md',
    'repo/markdown/Options/Particles/Life.md',
    'repo/markdown/Options/Particles/Twinkle.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
