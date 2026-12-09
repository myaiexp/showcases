// blockly example: Subtypes and Parameterized Types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Subtypes and Parameterized Types',
  summary:
    'Outputs that list both their type and its supertype, so a Dog block fits an \'Animal\' input but an Animal block does not fit a \'Dog\' input. Typed lists work the same way: \'List<Number>\' also carries \'List\'.',
  section: 'Connections',
  tags: ['output check array', 'subtype', 'parameterized types', 'connectionChecker.canConnect'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-checks.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-check-playbook.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
