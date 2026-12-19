// pts showcase: Beat poster
import { defineShowcase } from '@/types.ts';

export default defineShowcase({
  title: 'Beat poster',
  summary:
    'A gig poster for an invented night that moves on the beat. Every bar a Tempo re-splits the sheet into new rectangles and the bill eases into them, each word set as large as its cell allows, upright, turned or on two lines; every beat a shape blooms in a different cell, and each phrase steps the Oklch palette to a new hue. Tap the poster four times, press Space or use Tap tempo to set the BPM from the median of your taps; hold freezes the layout, and the chips pick a colour.',
  // The library APIs this piece composes.
  tags: ['Tempo.every', 'Tempo.bpm', 'Rectangle.halves', 'Rectangle.quadrants', 'Rectangle.fromTopLeft', 'Rectangle.fromCenter', 'Typography.fontSizeToBox', 'Shaping.cubicInOut', 'Shaping.sineInOut', 'Shaping.exponentialOut', 'Color.oklch', 'Circle.fromCenter', 'Polygon.fromCenter', 'CanvasForm.font', 'CanvasForm.text'],
  // The vendored docs files whose APIs it uses (keys of docs/MANIFEST.json).
  docs: ['repo/guide/md/_0700_Animation.md', 'repo/guide/md/_0600_Typography.md', 'repo/src/Play.ts', 'repo/src/Op.ts', 'repo/src/Num.ts', 'repo/src/Color.ts', 'repo/src/Typography.ts', 'repo/src/Canvas.ts'],
  added: '2026-12-19',
});
