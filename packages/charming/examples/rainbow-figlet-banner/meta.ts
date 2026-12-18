// charming example: Rainbow figlet banner
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rainbow figlet banner',
  summary:
    "A marquee of figlet ASCII-art text scrolling across the terminal under a moving sinebow. cm.figlet draws the banner in the standard font, renderer.textBBox measures it in cells so two copies wrap seamlessly, and the fill is a per-character function of the column; a dim second banner in the bundled ghost font sits in the corner.",
  section: 'Highlights',
  tags: ['cm.figlet', 'fontFamily: "ghost"', 'fill function', 'textBBox', 'textAlign', 'textBaseline', 'cm.terminal'],
  docs: ['repo/docs/terminal.md', 'repo/docs/get-started.md', 'repo/src/terminal/textBBox.js'],
  provenance: 'pure',
  added: '2026-11-29',
});
