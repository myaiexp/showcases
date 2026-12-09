// blockly example: Validation and Warnings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Validation and Warnings',
  summary:
    'The docs\' list-range block: number fields with min and precision, an extension that forces the last number odd, and a change listener that sets a warning and disables the block when the range is backwards.',
  section: 'Block Definitions',
  tags: ['setValidator', 'setOnChange', 'setWarningText', 'setDisabledReason', 'min', 'precision', 'Extensions.register'],
  docs: [
    'repo/packages/docs/docs/codelabs/validation-and-warnings/creating-the-block.mdx',
    'repo/packages/docs/docs/codelabs/validation-and-warnings/validating-blocks.mdx',
    'repo/packages/docs/docs/codelabs/validation-and-warnings/displaying-warnings.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
