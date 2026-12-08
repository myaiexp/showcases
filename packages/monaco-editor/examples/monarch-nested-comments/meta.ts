// monaco-editor example: Nested comments with @push and @pop
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Nested comments with @push and @pop',
  summary: 'A comment state that pushes itself on every opener and pops on every closer, so nested comments end only when all levels close.',
  section: 'Monarch',
  tags: ['@push', '@pop', 'next', 'tokenizer'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
