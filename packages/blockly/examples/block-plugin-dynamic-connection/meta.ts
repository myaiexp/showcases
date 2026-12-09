// blockly example: Dynamic Connection Blocks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dynamic Connection Blocks',
  summary:
    '@blockly/block-dynamic-connection gives if, join and list blocks that grow a new input when a block is dragged toward the last one and shrink when it is dropped. The previewer is decorated through the plugins option, and cards simulate the drag.',
  section: 'Block Plugins',
  tags: ['decoratePreviewer', 'finalizeConnections', 'blockIsDynamic', 'dynamic_text_join', 'dynamic_list_create', 'dynamic_if', 'onPendingConnection'],
  docs: [
    'repo/packages/plugins/block-dynamic-connection/README.md',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
