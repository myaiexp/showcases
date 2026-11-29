// charming example: cm.prepare, reused across paths
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'cm.prepare, reused across paths',
  summary:
    'cm.prepare(text, font) measures a string once and returns a prepared value. Passing it as prepared to layoutTextInPath lets one measurement serve any number of shapes, so four different paths (circle, rect, ellipse and triangle) are re-laid every frame without measuring the text again.',
  section: 'Pretext',
  tags: ['cm.prepare', 'prepared', 'cm.layoutTextInPath', 'cm.pathRect', 'cm.pathCircle', 'cm.pathEllipse'],
  docs: ['repo/docs/pretext.md', 'repo/docs/path.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
