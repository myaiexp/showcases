// blockly example: Your First Custom Block
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Your First Custom Block',
  summary:
    'The getting-started codelab’s add_text block end to end: a JSON definition registered with defineBlocks, a JavaScript generator that adds its helper function once with provideFunction_, and the program re-run on every change, its code and output shown beside it.',
  section: 'Get Started',
  tags: ['createBlockDefinitionsFromJsonArray', 'defineBlocks', 'forBlock', 'valueToCode', 'provideFunction_', 'FUNCTION_NAME_PLACEHOLDER_', 'workspaceToCode', 'addChangeListener'],
  docs: [
    'repo/packages/docs/docs/codelabs/getting-started/create-a-custom-block.mdx',
    'repo/packages/docs/docs/codelabs/getting-started/generate-javaScript-code.mdx',
    'repo/packages/docs/docs/codelabs/getting-started/run-generated-code.mdx',
    'repo/packages/docs/docs/guides/get-started/blocks.mdx',
    'repo/packages/docs/docs/guides/get-started/code-generation.mdx',
    'repo/packages/docs/docs/guides/app-integration/running-javascript.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
