// blockly example: Infinite Loop Trap
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Infinite Loop Trap',
  summary:
    'A loop whose condition never becomes false would freeze a naive runner. INFINITE_LOOP_TRAP injects a checkLoop call into every loop body, and the sandboxed program is stopped after a step budget.',
  section: 'Running Code',
  tags: ['INFINITE_LOOP_TRAP', 'checkLoop', 'controls_whileUntil', 'Interpreter.step', 'try finally'],
  docs: [
    'repo/packages/docs/docs/guides/app-integration/run-code.mdx',
    'repo/packages/docs/docs/guides/app-integration/running-javascript.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
