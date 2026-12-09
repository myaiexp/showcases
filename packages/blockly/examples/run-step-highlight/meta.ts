// blockly example: Stepping and Highlighting Blocks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Stepping and Highlighting Blocks',
  summary:
    'STATEMENT_PREFIX makes the generator emit highlightBlock(id) before every statement, and the interpreter pauses on each call to light that block. A speed slider changes the pause between steps.',
  section: 'Running Code',
  tags: ['STATEMENT_PREFIX', 'highlightBlock', 'Interpreter.step', 'createNativeFunction', 'REGEXP_MODE'],
  docs: [
    'repo/packages/docs/docs/guides/app-integration/run-code.mdx',
    'repo/packages/docs/docs/guides/app-integration/running-javascript.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
