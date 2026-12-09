// blockly example: One Block, Five Languages
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One Block, Five Languages',
  summary:
    'A \'blink the light\' block with a block-code generator for JavaScript, Python, Lua, Dart and PHP. Each is a separate forBlock entry on its language generator; the dropdown picks which one produces the code.',
  section: 'Code Generation',
  tags: ['forBlock', 'javascriptGenerator', 'pythonGenerator', 'luaGenerator', 'dartGenerator', 'phpGenerator', 'workspaceToCode'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/overview.mdx',
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/block-code.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
