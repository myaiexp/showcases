// blockly example: Save and Load
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Save and Load',
  summary:
    'Blockly.serialization.workspaces.save turns the left workspace into JSON, shown in full, and load rebuilds the same blocks in a read-only copy on the right. Edit, save and load to watch the state travel.',
  section: 'Get Started',
  tags: ['serialization.workspaces.save', 'serialization.workspaces.load', 'readOnly', 'clear'],
  docs: [
    'repo/packages/docs/docs/guides/get-started/save-and-load.mdx',
    'repo/packages/docs/docs/guides/configure/serialization.mdx',
    'repo/packages/docs/docs/guides/configure/configuration_struct.mdx',
    'repo/packages/docs/docs/codelabs/getting-started/save-load-workspace.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
