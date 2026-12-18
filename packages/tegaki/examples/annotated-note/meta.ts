// tegaki example: Annotated To-Do Note
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Annotated To-Do Note',
  summary:
    'A shopping note marked up while it is written: four annotatePlugins in one list double-underline the heading, highlight “eggs”, strike out a done task and circle “plants”, each with when: “each”, so a mark is drawn as soon as its line or word is written and the pen waits for it.',
  section: 'Highlights',
  tags: ['annotatePlugin', 'mark', 'target', 'pick', 'when', 'roughness'],
  docs: ['repo/packages/website/src/content/docs/api/renderer.mdx'],
  provenance: 'pure',
  added: '2026-12-08',
});
