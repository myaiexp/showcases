// css-doodle showcase: Northern lights
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Northern lights',
  summary:
    'An animated winter-night wallpaper: a GLSL sky of twinkling stars and fbm-warped aurora curtains, a far mountain line, a ridge of spruce silhouettes and a lake that mirrors it all with ripples. Drag across the sky to steer the curtains through u_mouse, pick quiet, active or storm to recompile the shader, and tap the trees to replant them.',
  tags: ['@shaders', 'u_time', 'u_mouse', 'u_resolution', '@shape', '@r', '@grid', '@seed', 'layered doodles'],
  docs: [
    'pages/css-doodle-com/reference/function-shaders.md',
    'pages/css-doodle-com/reference/function-shape.md',
    'pages/css-doodle-com/reference/function-r.md',
    'repo/docs/languages.md',
  ],
  added: '2026-12-19',
});
