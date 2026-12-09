// blockly example: Accepting Several Types or Any
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Accepting Several Types or Any',
  summary:
    'A \'show on display\' block that accepts Number or String (an array check), a \'log anything\' block with a null check, and a number-only block. A matrix lists which block fits which input.',
  section: 'Connections',
  tags: ['setCheck', 'array check', 'null check', 'connectionChecker.canConnect'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-checks.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-check-playbook.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
