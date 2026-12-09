// blockly example: Caching Inner Code: Temporary Variables
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Caching Inner Code: Temporary Variables',
  summary:
    'A \'print last item\' statement block whose list input is evaluated once: the generator stores it in a distinct temporary variable from nameDB_.getDistinctName, and skips the variable when the code is already a plain name.',
  section: 'Code Generation',
  tags: ['nameDB_.getDistinctName', 'NameType.VARIABLE', 'valueToCode', 'Order.MEMBER', 'temporary variable'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/caching-arguments.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
