// blockly example: Generic Types With Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Generic Types With Events',
  summary:
    'An \'identity\' block that has no fixed type: a change listener copies the connected child\'s output check onto its own output, so it fits wherever its content would. Checks cannot express generics, so this is the docs\' workaround.',
  section: 'Connections',
  tags: ['setOutput', 'getCheck', 'onchange', 'Events.BLOCK_MOVE'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-checks.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
