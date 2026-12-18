// opentype.js: reads and writes OpenType fonts, giving the outlines of text as Bézier paths
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'opentype.js',
  npm: 'opentype.js',
  tagline:
    'Font parser and writer: the letterforms of any text as Bézier paths for canvas or SVG, with kerning, ligatures, Arabic shaping, hinting, variable axes and colour glyphs.',
  about: [
    'opentype.js reads a TTF, OTF or WOFF file into a Font object: its glyphs, metrics, names and tables. Font.getPath turns a string into one path of moveTo, lineTo and curve commands, with kerning, ligatures and Arabic joining applied, which you draw on a canvas, export as SVG path data or take apart point by point.',
    'Variable fonts take axis values per call, COLR/CPAL colour glyphs come with palette and layer managers, and SVG glyphs draw as images. Fonts can also be built from scratch out of paths and saved back out as OTF files, which the browser can then use as a web font.',
    'Every example loads one of the opentype.js repo’s own test fonts (SIL OFL and Apache licensed), served by this site, or builds its font in code. Nothing is fetched from elsewhere.',
  ].join(' '),
  category: 'Text',
  homepage: 'https://opentype.js.org/',
  docsUrl: 'https://github.com/opentypejs/opentype.js#readme',
  repo: 'https://github.com/opentypejs/opentype.js',
  added: '2026-12-09',
  // The Highlights open on what opentype.js does best: text as editable outlines.
  lead: [
    'weight-wave',
    'color-font-from-code',
    'font-from-a-formula',
    'neon-signature',
    'particle-type',
    'kinetic-type',
    'text-on-a-circle',
    'arabic-joined',
    'emoji-outlines',
    'glyph-anatomy',
    'letter-morph',
    'outline-echoes',
    'type-specimen',
  ],
  // Highlights first, then the README's chapter order (loading, crafting, saving, the Font
  // object and its options, palettes, layers, variation, Glyph, Path, path commands), then
  // the parts the README names but only src/ documents: tables, substitution, SVG glyphs.
  sections: [
    'Highlights',
    'Loading',
    'Crafting Fonts',
    'Saving',
    'Font',
    'Render Options',
    'Palettes',
    'Layers',
    'Variation',
    'Glyph',
    'Path',
    'Path Commands',
    'Font Tables',
    'Substitution',
    'SVG Glyphs',
  ],
});
