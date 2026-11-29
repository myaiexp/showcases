// hyperframes example: Sealed player (sandbox-origin)
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Sealed player (sandbox-origin)',
  summary:
    'sandbox-origin="opaque" removes allow-same-origin from the player’s iframe, so the composition can no longer read the page (or the page the composition): contentDocument is unreachable, as the caption reports. Playback, the controls and the events keep working over the postMessage bridge, and the player injects the runtime it was built with.',
  section: 'Player',
  tags: ['sandbox-origin', 'opaque', 'iframeElement', 'postMessage', 'ready'],
  docs: ['repo/docs/packages/player.mdx', 'repo/packages/player/README.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
