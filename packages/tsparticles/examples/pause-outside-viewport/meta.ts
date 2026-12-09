// tsparticles example: Pause when out of view
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pause when out of view',
  summary:
    "A container that cannot be seen does not need to draw. The caption reads the container's animation status every moment, so scrolling this scene away and back shows it pause and resume.",
  section: 'Root Options',
  tags: ['pauseOnOutsideViewport', 'Container.animationStatus'],
  docs: ['repo/markdown/Options.md', 'repo/markdown/Container.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
