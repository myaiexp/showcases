// tsparticles example: A custom easing for repulse
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A custom easing for repulse',
  summary:
    'addEasing registers a function from 0..1 to 0..1 under a name; the repulse mode uses it for its fall-off, so the cleared ring around the pointer has hard stepped edges.',
  section: 'Customization',
  tags: ['pluginManager.addEasing', 'modes.repulse.easing'],
  docs: [
    'repo/markdown/Plugins.md',
    'repo/markdown/Options/Plugins/Easings.md',
    'repo/interactions/external/repulse/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
