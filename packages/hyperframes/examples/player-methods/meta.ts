// hyperframes example: Play, pause and seek from code
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Play, pause and seek from code',
  summary:
    'The player’s media-style API on a six-second timecode film: play(), pause(), seek(2.5) (which pauses there), seek(4, { keepPlaying: true }) (which keeps a playing film playing) and setting currentTime. The line under the film reads currentTime, duration and paused on every timeupdate.',
  section: 'Player',
  tags: ['play', 'pause', 'seek', 'keepPlaying', 'currentTime', 'duration', 'paused', 'timeupdate'],
  docs: ['repo/docs/packages/player.mdx', 'repo/packages/player/README.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
