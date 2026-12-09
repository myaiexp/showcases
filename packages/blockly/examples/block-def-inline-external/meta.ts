// blockly example: Inline vs External Inputs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Inline vs External Inputs',
  summary:
    'The same \'move to\' block drawn with inline and then external inputs. A control flips setInputsInline and the connectors move between inside the block and its edge.',
  section: 'Block Definitions',
  tags: ['setInputsInline', 'getInputsInline', 'inputsInline'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/define/inline-vs-external.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
