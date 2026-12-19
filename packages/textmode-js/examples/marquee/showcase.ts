// textmode-js showcase: Marquee
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Marquee',
  summary:
    'A cinema marquee at night. The film title is FIGlet text in a bulb font built in code, every letter a pattern of bulbs whose colour comes from a per-cell resolver (spell, chase, sparkle, wave, flash). A bloom filter on an additive layer makes the lit bulbs glow; tap a bulb and it flickers and dies until you fix it.',
  tags: [
    'figText', 'parseFigFont', 'FigTextCellContext', 'charColor', 'cellColor', 'horizontalLayout', 'measureText',
    'layers.add', 'BLEND_ADDITIVE', 'layer.filter', 'bloom', 'mousePressed', 'touchStarted',
  ],
  docs: [
    'repo/docs/figlet-typography.md',
    'repo/docs/layers-and-compositing.md',
    'repo/docs/filters.md',
    'repo/docs/event-handling.md',
    'repo/docs/characters-and-colors.md',
    'repo/api/textmode.figlet.js/interfaces/FigTextCellContext.md',
    'repo/api/textmode.figlet.js/interfaces/FigTextOptions.md',
    'repo/api/textmode.figlet.js/classes/TextmodeFigFont/methods/measureText.md',
  ],
  added: '2026-12-19',
});
