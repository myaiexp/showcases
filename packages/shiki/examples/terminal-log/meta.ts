// shiki example: Terminal build log
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Terminal build log',
  summary:
    'A build and test run scrolls by in colour: green ticks, a yellow warning, a red failing test. The log is plain text with ANSI escape codes, and Shiki\'s special ansi language turns them into the theme\'s terminal colours, bold, dim and underline.',
  section: 'Highlights',
  tags: ['codeToHtml', "lang: 'ansi'"],
  docs: ['repo/docs/languages.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
