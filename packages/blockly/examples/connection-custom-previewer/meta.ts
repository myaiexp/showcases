// blockly example: Custom Connection Previewer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom Connection Previewer',
  summary:
    'A previewer registered under its own name that extends the insertion-marker one: it adds a CSS highlight to the block being replaced and reports every preview, replacement and hide call. Blocks are previewed by timer in the card.',
  section: 'Connections',
  tags: ['IConnectionPreviewer', 'InsertionMarkerPreviewer', 'previewConnection', 'previewReplacement', 'hidePreview', 'registry.Type.CONNECTION_PREVIEWER'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-previews.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
