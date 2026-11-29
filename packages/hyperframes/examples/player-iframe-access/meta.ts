// hyperframes example: Reach into the composition
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Reach into the composition',
  summary:
    'Once ready, player.iframeElement gives the iframe inside the player’s shadow DOM; its contentDocument lists the [data-composition-id] roots and its contentWindow.__timelines holds the registered GSAP timeline, read here for its duration and tween count. The button recolours an element inside the film from the page, which same-origin access allows.',
  section: 'Player',
  tags: ['iframeElement', 'contentDocument', 'contentWindow.__timelines', 'shadow DOM', 'same-origin'],
  docs: ['repo/docs/packages/player.mdx', 'repo/packages/player/README.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
