// blockly example: Connection Checks as Types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Connection Checks as Types',
  summary:
    'Output and input checks used as types: a Celsius block fits the converter\'s input, a Fahrenheit block is refused. Each attempt is logged with the checker\'s verdict, and the full view lets you try it by hand.',
  section: 'Connections',
  tags: ['output', 'check', 'setCheck', 'connectionChecker.canConnect', 'connection.connect', 'getCheck'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-checks.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-check-playbook.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
