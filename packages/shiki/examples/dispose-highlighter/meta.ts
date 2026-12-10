// shiki example: dispose() and what follows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'dispose() and what follows',
  summary:
    'A highlighter holds grammar and engine resources that are not garbage collected, so highlighter.dispose() frees them explicitly. Right after dispose, a call on the same instance throws; the card keeps cycling between a live highlighter, a disposed one and a new one.',
  section: 'Engines and Bundles',
  tags: ['dispose', 'createHighlighter', 'best-performance'],
  docs: [
    'repo/docs/guide/best-performance.md',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
