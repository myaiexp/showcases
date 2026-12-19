// css-doodle showcase: Endpapers
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Endpapers',
  summary:
    "A bookbinder's marbling bench. Choose two inks, let @pigment() mix them into a third the way paint mixes, and pull a sheet: @marble() drops the ink on the bath, and the comb drags it into Gelder, Nonpareil or Peacock feathers. The sheet is laid as the endpapers of an open hardback whose cloth cover is a @mesh-gradient(), and the panels, the lifted sheet and the chips settle on @spring() easings.",
  tags: ['@marble', '@pigment', '@mesh-gradient', '@spring', '@use', 'drops', 'comb', 't'],
  docs: [
    'pages/css-doodle-com/addons.md',
    'repo/src/marble/README.md',
    'repo/src/pigment/README.md',
    'repo/src/gradient-2d/README.md',
    'repo/src/spring/README.md',
    'pages/css-doodle-com/reference/attribute-use.md',
  ],
  added: '2026-12-19',
});
