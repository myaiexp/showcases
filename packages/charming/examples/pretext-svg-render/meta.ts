// charming example: Pretext text in a path, drawn as SVG
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pretext text in a path, drawn as SVG',
  summary:
    'The fragments from layoutTextInPath can be bound to SVG text nodes with cm.svg: the data attribute makes one <text> per fragment, and a transform function places and rotates it. An ellipse path stretches and squeezes while the words re-flow inside it.',
  section: 'Pretext',
  tags: ['cm.layoutTextInPath', 'cm.pathEllipse', 'cm.svg', 'data', 'texts'],
  docs: ['repo/docs/pretext.md', 'repo/docs/dom.md', 'repo/docs/path.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
