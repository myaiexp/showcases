// The repo's test fonts, served by this site and fetched once per page
import abril from '../docs/repo/test/fonts/AbrilFatface-Regular.otf?url';
import singleLine from '../docs/repo/test/fonts/CFF1SingleLinePaintTypeTEST.otf?url';
import changa from '../docs/repo/test/fonts/Changa-Regular.ttf?url';
import changaVariable from '../docs/repo/test/fonts/Changa-VariableFont_wght.ttf?url';
import firaWoff from '../docs/repo/test/fonts/FiraSansMedium.woff?url';
import fira from '../docs/repo/test/fonts/FiraSansOT-Medium.otf?url';
import jomhuria from '../docs/repo/test/fonts/Jomhuria-Regular.ttf?url';
import notoEmoji from '../docs/repo/test/fonts/noto-emoji.ttf?url';
import roboto from '../docs/repo/test/fonts/Roboto-Black.ttf?url';
import scheherazade from '../docs/repo/test/fonts/Scheherazade-Bold.ttf?url';
import sourceSans from '../docs/repo/test/fonts/SourceSansPro-Regular.otf?url';
import sub5 from '../docs/repo/test/fonts/sub5.ttf?url';
import cmap14 from '../docs/repo/test/fonts/TestCMAP14.otf?url';
import svgGradient from '../docs/repo/test/fonts/TestSVGgradientTransform.otf?url';
import svgMulti from '../docs/repo/test/fonts/TestSVGmultiGlyphs.otf?url';
import vibur from '../docs/repo/test/fonts/Vibur.woff?url';
import zycon from '../docs/repo/test/fonts/Zycon.ttf?url';

/**
 * Every font file an example may load, by the name examples pass to `fontFile`. What each holds
 * (outlines, tables, features, axes) is in shared/traps.md § Fonts.
 */
export const FONTS = {
  'Abril Fatface': abril,
  'Single Line Test': singleLine,
  Changa: changa,
  'Changa Variable': changaVariable,
  'Fira Sans WOFF': firaWoff,
  'Fira Sans': fira,
  Jomhuria: jomhuria,
  'Noto Emoji': notoEmoji,
  'Roboto Black': roboto,
  Scheherazade: scheherazade,
  'Source Sans Pro': sourceSans,
  'Ligature Test': sub5,
  'CMAP 14 Test': cmap14,
  'SVG Gradient Test': svgGradient,
  'SVG Glyphs Test': svgMulti,
  Vibur: vibur,
  Zycon: zycon,
} as const;

export type FontName = keyof typeof FONTS;

// One download per file per page, like the browser cache would give a fetched font. Callers get
// the same ArrayBuffer: opentype.parse reads it and never writes to it.
const files = new Map<FontName, Promise<ArrayBuffer>>();

/** The bytes of one bundled font file, ready for `opentype.parse`. */
export function fontFile(name: FontName): Promise<ArrayBuffer> {
  let file = files.get(name);
  if (!file) {
    file = fetch(FONTS[name]).then((res) => {
      if (!res.ok) throw new Error(`font ${name}: HTTP ${res.status}`);
      return res.arrayBuffer();
    });
    // A failed download is not cached, so the next example tries again.
    file.catch(() => files.delete(name));
    files.set(name, file);
  }
  return file;
}
