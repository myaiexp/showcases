// blockly example: Mutator XML Hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Mutator XML Hooks',
  summary:
    'The legacy pair mutationToDom and domToMutation next to the JSON pair: a block with a counted input list is saved both as JSON extraState and as XML with a mutation element, and both load back to the same shape.',
  section: 'Mutators',
  tags: ['mutationToDom', 'domToMutation', 'Blockly.Xml.blockToDom', 'Blockly.Xml.domToText', 'saveExtraState', 'loadExtraState'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/mutators.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
