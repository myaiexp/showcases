// blockly example: Top-Level Connections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Top-Level Connections',
  summary:
    'A tiny scripting kit that shows the four top-level connections: a hat block with only a next connection, stack blocks with previous and next, a cap with only previous, and a value block with an output.',
  section: 'Block Definitions',
  tags: ['previousStatement', 'nextStatement', 'output', 'setPreviousStatement', 'setNextStatement', 'setOutput'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/top-level-connections.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/define/structure-json.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
