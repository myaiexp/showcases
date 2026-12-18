// Tegaki: handwriting animation for any font, written stroke by stroke on a canvas
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Tegaki',
  npm: 'tegaki',
  tagline:
    'An MIT handwriting animation library: it turns a font into pen strokes, then writes any text with them stroke by stroke, in the order a hand would, over real selectable text, with plugins that reshape, retime and paint the ink.',
  about:
    'new TegakiEngine(container, { text, font }) lays the text out with the browser, draws each glyph’s strokes from the font bundle on a canvas above the real DOM text, and plays them on its own clock, on yours (controlled time) or on a CSS custom property. Thirteen bundled fonts cover Latin, Hebrew, Arabic, Devanagari, Bengali, Japanese, Korean and Simplified Chinese, shaped by harfbuzz. Plugins glow, taper, colour, vary, boil and annotate the ink, and your own plugins hook every stage: geometry, timing, painting, underlays and overlays, every frame, and the exported SVG. Every example in this gallery is built from the Tegaki 1.1.0 docs (the tegaki.ink pages, the README and the CHANGELOG) and its published source, with the vanilla engine and the web component; the gallery registers the harfbuzz shaper once for the whole page, as the docs do for an app.',
  category: 'Animation',
  homepage: 'https://tegaki.ink/',
  docsUrl: 'https://tegaki.ink/getting-started/',
  repo: 'https://github.com/gkurt/tegaki',
  added: '2026-12-08',
  // The gallery opens on what the library does at full stretch.
  lead: [
    'scripts-of-the-world',
    'neon-sign',
    'signed-letter',
    'ink-wash-brush',
    'pen-plotter',
    'laser-engraver',
    'kanji-practice-sheet',
    'chat-reply-stream',
    'chalkboard-lesson',
    'annotated-note',
  ],
  // Highlights first, then the docs' own order: getting started, the vanilla and web-component
  // guides, the rendering guide (styling, time modes, pressure), shaping and streaming, the
  // renderer API (fonts, timing, the style plugins, writing plugins, strokes and frames, SVG
  // export, the helper functions).
  sections: [
    'Highlights',
    'Getting started',
    'Vanilla engine',
    'Web component',
    'Styling',
    'Time control',
    'Shaping and scripts',
    'Streaming',
    'Fonts',
    'Timeline',
    'Style plugins',
    'Writing plugins',
    'Strokes and frames',
    'SVG export',
    'Helpers',
  ],
});
