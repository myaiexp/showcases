// charming example: context2d container option
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'context2d container option',
  summary:
    'With container set to a node, or to a selector string, context2d appends the canvas to it for you; without it you append context.canvas yourself. A wall of small canvases fills up here, each made by one context2d call with the same container, then is cleared and started again.',
  section: 'Canvas',
  tags: ['cm.context2d', 'container', 'width', 'height'],
  docs: ['repo/docs/canvas.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
