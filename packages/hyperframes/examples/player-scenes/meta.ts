// hyperframes example: Scene list as chapters
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scene list as chapters',
  summary:
    'Three chapters, each an inline nested composition chained with relative starts (data-start="intro", "middle"). The runtime reports them to the player as scenes with an id, start and duration; the scenes event (and player.scenes) turn into chapter buttons that seek with keepPlaying.',
  section: 'Player',
  tags: ['scenes', 'player.scenes', 'seek', 'keepPlaying', 'nested composition', 'relative timing'],
  docs: ['repo/docs/packages/player.mdx', 'repo/packages/player/README.md', 'repo/docs/concepts/compositions.mdx'],
  provenance: 'pure',
  added: '2026-11-29',
});
