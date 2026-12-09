// tsparticles example: Click cannon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Click cannon',
  summary:
    'The cannon click mode shows an aiming line while you hold and drag, then fires a spread of particles opposite to the drag when you release.',
  section: 'Interactivity',
  tags: [
    'onClick',
    'cannon',
    'modes.cannon.spread',
    'modes.cannon.velocityFactor',
    'modes.cannon.maxParticles',
    'modes.cannon.vectorColor',
  ],
  docs: [
    'repo/markdown/Options/Interactivity.md',
    'repo/markdown/Options/Interactivity/Events.md',
    'repo/markdown/Options/Interactivity/Modes.md',
    'repo/interactions/external/cannon/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
