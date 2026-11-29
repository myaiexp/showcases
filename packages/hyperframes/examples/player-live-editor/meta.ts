// hyperframes example: Live composition editor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Live composition editor',
  summary:
    'The composition’s own HTML sits in a textarea under the player; 600 ms after you stop typing, the edited text is handed to a fresh player as srcdoc and plays from the start. Change the title, a colour or a tween’s duration and see it at once; a broken timeline shows the player’s error event instead.',
  section: 'Player',
  tags: ['srcdoc', 'ready', 'error', 'live editing'],
  docs: ['repo/docs/packages/player.mdx', 'repo/docs/reference/html-schema.mdx'],
  provenance: 'pure',
  added: '2026-11-29',
});
