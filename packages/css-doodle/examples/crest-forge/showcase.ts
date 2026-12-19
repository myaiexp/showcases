// css-doodle showcase: Crest forge
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Crest forge',
  summary:
    'Write a name and a coat of arms is struck for it. The name is the doodle seed, and every heraldic choice is a seeded pick inside the css-doodle code: a shield outline and its division (per pale, per bend, quarterly, per saltire), one to three charges built from shape groups (a tower, a key, a crescent, a heart), tinctures that obey the rule of tincture, and a ribbon carrying the name on a curved SVG text path. The same name always forges the same arms.',
  tags: ['@seed', '@p', '@match', '@svg', '@shape', 'union', 'subtract', 'intersect', 'textPath', 'clipPath', '@r'],
  docs: [
    'pages/css-doodle-com/reference/attribute-seed.md',
    'pages/css-doodle-com/reference/property-seed.md',
    'pages/css-doodle-com/reference/function-shape.md',
    'pages/css-doodle-com/reference/function-svg.md',
    'pages/css-doodle-com/reference/function-p.md',
    'pages/css-doodle-com/reference/function-match.md',
  ],
  added: '2026-12-19',
});
