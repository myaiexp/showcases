// hyperframes example: Controls and click behaviour
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Controls and click behaviour',
  summary:
    'The controls attribute added and removed while the film plays: the bar (play/pause, scrubber, time, volume, speed, fullscreen) always reflects the current state. disableClickToPlay stops a click on the film from toggling playback, and disableFullscreen hides the fullscreen button.',
  section: 'Player',
  tags: ['controls', 'disable-click-to-play', 'disableClickToPlay', 'disable-fullscreen', 'disableFullscreen'],
  docs: ['repo/docs/packages/player.mdx', 'repo/packages/player/README.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
