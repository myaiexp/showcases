// tsparticles example: Particles that reveal the background
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particles that reveal the background',
  summary:
    'With a cover color and the destination-out composite, each particle erases the cover where it sits and shows the gradient background beneath.',
  section: 'Root Options',
  tags: ['backgroundMask', 'backgroundMask.cover', 'backgroundMask.composite', 'background.image'],
  docs: [
    'repo/markdown/Options/BackgroundMask.md',
    'repo/markdown/Options/Plugins/BackgroundMask.md',
    'repo/plugins/backgroundMask/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
