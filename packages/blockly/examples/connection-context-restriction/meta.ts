// blockly example: Restricting the Greater Context
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Restricting the Greater Context',
  summary:
    'A \'skip this room\' block that only makes sense inside a cleaning loop. Checks cannot express that, so an onchange handler disconnects it and warns when it lands outside the loop.',
  section: 'Connections',
  tags: ['onchange', 'getSurroundParent', 'Events.BLOCK_MOVE', 'unplug', 'setWarningText'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-checks.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
