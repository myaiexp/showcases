// hyperframes example: Custom control icons
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom control icons',
  summary:
    'Three <svg> children with slot="play-icon", slot="pause-icon" and slot="loading-mark" replace the player’s own glyphs; they take the control bar’s colour through currentColor and set their own size. Slots you leave out (the volume icons here) keep the defaults.',
  section: 'Player',
  tags: ['slot', 'play-icon', 'pause-icon', 'loading-mark', 'currentColor'],
  docs: ['repo/docs/packages/player.mdx', 'repo/packages/player/README.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
