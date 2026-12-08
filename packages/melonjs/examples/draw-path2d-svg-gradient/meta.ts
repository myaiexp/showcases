// melonjs example: renderer.path2D: an SVG path, and a linear gradient fill
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'renderer.path2D: an SVG path, and a linear gradient fill',
  summary:
    'Paths built on renderer.path2D (an absolute SVG string, a curve and an arc) are filled with flat colours, and a Gradient made by createLinearGradient fills a rectangle. The browser Path2D class would be rejected, so the renderer\'s own is used.',
  section: 'Camera and drawing',
  tags: ['renderer.path2D', 'parseSVGPath', 'createLinearGradient', 'addColorStop', 'Gradient', 'renderer.setColor'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-camera-and-drawing/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
