// blockly example: Stacks in a Fixed Order
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stacks in a Fixed Order',
  summary:
    'Statement checks that force a recipe order: prep, then any number of cook steps, then serve. The next-connection checks say what may follow, the previous-connection checks say what the block is.',
  section: 'Connections',
  tags: ['previousStatement', 'nextStatement', 'statement checks', 'ordered stacks', 'middle blocks'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-checks.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-check-playbook.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
