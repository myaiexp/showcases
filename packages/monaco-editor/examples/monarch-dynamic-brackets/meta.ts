// monaco-editor example: Dynamic token classes for matching tags
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dynamic token classes for matching tags',
  summary: 'Each tag\'s token class contains its name and is marked bracket @open or @close, so the editor matches a closing tag only with its own opening tag.',
  section: 'Monarch',
  tags: ['bracket', '@open', '@close', 'matchBrackets'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
