// tsparticles example: A custom effect drawn around each particle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A custom effect drawn around each particle',
  summary:
    'addEffect registers a drawer that runs before each particle is drawn; this one paints a warm radial halo, and particles.effect.type switches it on by name, like fireflies.',
  section: 'Customization',
  tags: ['pluginManager.addEffect', 'IEffectDrawer.drawBefore', 'particles.effect'],
  docs: [
    'repo/markdown/Plugins.md',
    'repo/markdown/Options/Plugins/Effects.md',
    'repo/markdown/Options/Particles/Effect.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
