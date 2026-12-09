// blockly example: Async Calls: a Wait Block
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Async Calls: a Wait Block',
  summary:
    'A \'wait seconds\' block compiles to waitSeconds(n); the interpreter\'s createAsyncFunction pauses the program until a callback fires, so blocks after the wait run later while the page stays responsive.',
  section: 'Running Code',
  tags: ['createAsyncFunction', 'Interpreter.run', 'callback', 'waitSeconds', 'stage.after'],
  docs: [
    'repo/packages/docs/docs/guides/app-integration/run-code.mdx',
    'repo/packages/docs/docs/guides/app-integration/running-javascript.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
