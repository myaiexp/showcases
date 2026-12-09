// blockly example: Caching Inner Code: Utility Functions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Caching Inner Code: Utility Functions',
  summary:
    'A value block \'last element of\' that generates a call to a helper function instead of repeating its input. provideFunction_ adds the helper once however many blocks use it, and the order values change to FUNCTION_CALL.',
  section: 'Code Generation',
  tags: ['provideFunction_', 'FUNCTION_NAME_PLACEHOLDER_', 'Order.FUNCTION_CALL', 'Order.NONE', 'valueToCode'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/caching-arguments.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
