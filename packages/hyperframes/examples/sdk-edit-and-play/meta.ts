// hyperframes example: Edit a composition, then play it
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Edit a composition, then play it',
  summary:
    'The SDK’s core loop: openComposition() parses the authored HTML, typed methods (setText, setStyle) change elements by their data-hf-id inside one batch(), and serialize() returns the full document, which the player plays. Three versions of one promo card come from the same session.',
  section: 'SDK',
  tags: ['openComposition', 'setText', 'setStyle', 'batch', 'serialize', 'data-hf-id'],
  docs: ['repo/docs/sdk/quickstart.mdx', 'repo/docs/sdk/guides/querying-and-editing.mdx', 'repo/docs/packages/sdk.mdx'],
  provenance: 'pure',
  added: '2026-11-29',
});
