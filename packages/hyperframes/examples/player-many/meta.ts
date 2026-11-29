// hyperframes example: Many players on one page
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Many players on one page',
  summary:
    'Four <hyperframes-player> elements play the same six-second film at 0.5×, 1×, 1.5× and 2× (two in a card). Each one is its own iframe and runtime; low-power-idle makes a paused one check in once a second rather than every 80 ms, which the docs recommend for pages with many players. The buttons drive all of them at once.',
  section: 'Player',
  tags: ['low-power-idle', 'playback-rate', 'seek', 'keepPlaying', 'multiple players'],
  docs: ['repo/docs/packages/player.mdx', 'repo/packages/player/README.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
