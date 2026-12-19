// css-doodle showcase: Pottery wheel
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Pottery wheel',
  summary:
    'A potter\'s bench in raymarched 3D. Drag the six handles of a vase profile and the pot is thrown again on its wheel, a `@scene` lathe turning under a warm key light and a cool fill. Pick a glaze (celadon with crazing, tenmoku breaking to rust, slip bands, speckled stoneware), each one a fill expression of the point and the surface normal, then fire the kiln to see the glaze come to colour.',
  tags: ['@scene', 'lathe', 'points', 'fill expression', 'normal', 'light', 'ambient', 'shadow', 'view', 'update()'],
  docs: [
    'pages/css-doodle-com/reference/function-scene.md',
    'repo/docs/languages.md',
    'pages/css-doodle-com/reference/function-pattern.md',
  ],
  added: '2026-12-19',
});
