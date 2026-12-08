// melonjs example: Immediate-mode drawing: shapes, lines, alpha and line width
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Immediate-mode drawing: shapes, lines, alpha and line width',
  summary:
    'One Renderable draws with the renderer directly: filled and stroked rectangles and ellipses, a rounded rectangle, a polygon and lines. The global alpha and line width are part of the state each draw may set freely.',
  section: 'Camera and drawing',
  tags: ['renderer.fillRect', 'renderer.strokeRect', 'renderer.fillEllipse', 'renderer.strokeEllipse', 'renderer.fill', 'renderer.stroke', 'RoundRect', 'Polygon', 'renderer.lineWidth', 'renderer.setGlobalAlpha'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
