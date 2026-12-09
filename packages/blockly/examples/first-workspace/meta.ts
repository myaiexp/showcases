// blockly example: Your First Workspace
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Your First Workspace',
  summary:
    'The smallest Blockly app: Blockly.inject into a div with a flyout toolbox holding a repeat loop (with a shadow number already in it) and a text block. Drag them out and snap them together.',
  section: 'Get Started',
  tags: ['Blockly.inject', 'flyoutToolbox', 'shadow', 'Events.BLOCK_CREATE'],
  docs: [
    'repo/packages/docs/docs/guides/get-started/workspace-creation.mdx',
    'repo/packages/docs/docs/guides/get-started/toolbox.mdx',
    'repo/packages/docs/docs/codelabs/getting-started/create-a-blockly-workspace.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
