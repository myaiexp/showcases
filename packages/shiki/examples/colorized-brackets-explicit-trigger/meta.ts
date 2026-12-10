// shiki example: explicitTrigger and the meta string
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'explicitTrigger and the meta string',
  summary:
    'With explicitTrigger on, brackets are coloured only for blocks whose code fence meta contains colorize-brackets. The same code is rendered with that meta word, with other meta, and with none, using the meta option a markdown integration would fill in.',
  section: '@shikijs/colorized-brackets',
  tags: ['transformerColorizedBrackets', 'explicitTrigger', 'meta', '__raw', 'colorize-brackets'],
  docs: ['repo/docs/packages/colorized-brackets.md', 'repo/packages/colorized-brackets/src/index.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
