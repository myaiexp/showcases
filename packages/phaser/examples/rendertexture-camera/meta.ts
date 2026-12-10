// phaser example: RenderTexture Internal Camera
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'RenderTexture Internal Camera',
  summary:
    'Every RenderTexture has its own camera that transforms what draw() puts in. Scrolling and zooming that camera changes the same sprite pattern into a close-up and a pan, side by side.',
  section: 'Render Textures',
  tags: ['camera.setScroll', 'camera.setZoom', 'draw', 'add.renderTexture'],
  docs: ['repo/skills/render-textures/SKILL.md'],
  provenance: 'pure',
  added: '2026-12-10',
});
