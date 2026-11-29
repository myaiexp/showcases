// hyperframes example: Player events, logged
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Player events, logged',
  summary:
    'Listens for every event in the player’s table (ready with duration and size, play, pause, timeupdate with currentTime, ended, ratechange, volumechange, durationchange, resize, scenes, error) and logs each one with its detail. The film plays once, so ended fires; the buttons cause pause, play, ratechange and volumechange.',
  section: 'Player',
  tags: ['ready', 'timeupdate', 'ended', 'ratechange', 'volumechange', 'durationchange', 'resize', 'scenes', 'error', 'addEventListener'],
  docs: ['repo/docs/packages/player.mdx', 'repo/packages/player/README.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
