// hyperframes example: Playback rate
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Playback rate',
  summary:
    'The film starts at half speed from the playback-rate attribute; the select sets the playbackRate property from 0.25× to 4×, which fires ratechange. The hand and clock keep pace with the rate because the runtime seeks the timeline by the player’s clock rather than playing it on its own.',
  section: 'Player',
  tags: ['playback-rate', 'playbackRate', 'ratechange'],
  docs: ['repo/docs/packages/player.mdx', 'repo/packages/player/README.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
