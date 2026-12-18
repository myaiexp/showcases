// blockly example: Code Studio
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Code Studio',
  summary:
    'A FizzBuzz program in Scratch-style zelos blocks with a category toolbox. Its code is regenerated on every edit in JavaScript, Python, Lua, Dart or PHP, and Run steps through it in a sandboxed interpreter, lighting each block as it executes.',
  section: 'Highlights',
  tags: [
    'Blockly.inject',
    'categoryToolbox',
    'serialization.workspaces.load',
    'workspaceToCode',
    'addChangeListener',
    'STATEMENT_PREFIX',
    'highlightBlock',
    'renderer: zelos',
    'JS-Interpreter',
  ],
  docs: [
    'repo/packages/docs/docs/guides/get-started/workspace-creation.mdx',
    'repo/packages/docs/docs/guides/configure/configuration_struct.mdx',
    'repo/packages/docs/docs/guides/configure/toolboxes/category.mdx',
    'repo/packages/docs/docs/guides/configure/toolboxes/dynamic.mdx',
    'repo/packages/docs/docs/guides/configure/serialization.mdx',
    'repo/packages/docs/docs/guides/app-integration/run-code.mdx',
    'repo/packages/docs/docs/guides/app-integration/running-javascript.mdx',
    'repo/packages/docs/docs/guides/configure/grid.mdx',
    'repo/packages/docs/docs/guides/configure/zoom.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
