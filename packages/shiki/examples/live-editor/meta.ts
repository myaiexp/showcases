// shiki example: Live editor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Live editor',
  summary:
    'A plain textarea with Shiki underneath: the text you type is invisible, and the highlighted copy behind it is redrawn on every keystroke. Creating the highlighter once with its theme and language loaded makes codeToHtml synchronous, fast enough to keep up with typing.',
  section: 'Highlights',
  tags: ['createHighlighter', 'codeToHtml', 'one-dark-pro'],
  docs: ['repo/docs/guide/install.md', 'repo/docs/guide/best-performance.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
