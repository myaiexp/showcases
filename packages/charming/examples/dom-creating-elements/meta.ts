// charming example: cm.html and cm.svg: creating elements
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'cm.html and cm.svg: creating elements',
  summary:
    'cm.html and cm.svg turn a tagged template into real DOM nodes. One top-level element comes back as itself, several come back wrapped in a document fragment, and cm.svg builds SVG elements in the right namespace. Each form is rendered live, with its template source and what it returned.',
  section: 'DOM',
  tags: ['cm.html', 'cm.svg', 'document fragment', 'tagged template'],
  docs: ['repo/docs/dom.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
