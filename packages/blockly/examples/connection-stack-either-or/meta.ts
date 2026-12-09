// blockly example: Either-Or Stacks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Either-Or Stacks',
  summary:
    'A trip planner whose first block can be followed by flights or by trains but never a mix: each group\'s next check lists only its own group. Attempts to mix them are refused.',
  section: 'Connections',
  tags: ['nextStatement', 'previousStatement', 'either-or stacks', 'connectionChecker.canConnect'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-check-playbook.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection-checks.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
