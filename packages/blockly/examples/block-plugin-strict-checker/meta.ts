// blockly example: Strict Connection Checker
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Strict Connection Checker',
  summary:
    'Spreading the plugin\'s pluginInfo into the plugins option swaps in a checker where an unchecked (null) connection only joins another unchecked one. The same blocks are tried against the default checker and the strict one.',
  section: 'Block Plugins',
  tags: ['pluginInfo', 'StrictConnectionChecker', 'plugins', 'connectionChecker.canConnect'],
  docs: [
    'repo/packages/plugins/strict-connection-checker/README.md',
    'repo/packages/docs/docs/guides/create-custom-blocks/inputs/connection_checker.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
