// tsparticles example: Attract with restore
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Attract with restore',
  summary:
    'After an attract or repulse, restore sends the particles back toward where they started, after a delay and at its own speed.',
  section: 'Interactivity',
  tags: ['onClick', 'attract', 'modes.attract.restore', 'modes.attract.easing'],
  docs: [
    'repo/markdown/Options/Interactivity.md',
    'repo/markdown/Options/Interactivity/Events.md',
    'repo/markdown/Options/Interactivity/Modes.md',
    'repo/interactions/external/attract/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
