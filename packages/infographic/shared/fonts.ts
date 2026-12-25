// Bundled stand-ins for the library's five CDN fonts, so no render fetches
//
// The library registers five Chinese web fonts at assets.antv.antgroup.com, and every render
// appends a <link> for each registered font to <head>. Here each built-in family name is
// re-registered with no URLs (so no <link>), and a FontFace of the same family name is added to
// document.fonts from a bundled Latin font that plays the same role:
//   Alibaba PuHuiTi, Source Han Sans → Inter (sans) · Source Han Serif → Lora (serif)
//   LXGW WenKai → Kalam (brush) · 851tegakizatsu, the hand-drawn theme's font → Caveat
import { CAVEAT, type Face, INTER, KALAM, loadFaces, LORA } from '@/assets/fonts.ts';
import { once } from '@/once.ts';
import { registerFont } from '@antv/infographic';

/** Bundled faces for each family name, keyed by the name an SVG asks for. */
const STAND_INS: Record<string, Face[]> = {
  'Alibaba PuHuiTi': [INTER],
  'Source Han Sans': [INTER],
  'Source Han Serif': [LORA.regular, LORA.bold],
  'LXGW WenKai': [KALAM.regular, KALAM.bold],
  '851tegakizatsu': [CAVEAT.regular, CAVEAT.bold],
};

/** Families the gallery can draw with, for font pickers. */
export const LOCAL_FONTS = Object.keys(STAND_INS);

const absolute = (url: string): string => new URL(url, document.baseURI).href;

/**
 * A stylesheet URL (a blob: URL, so nothing leaves the page) declaring `family` from bundled
 * files: the shape registerFont's `fontWeight` values expect, a CSS file of @font-face rules.
 */
export function fontCssUrl(family: string, faces: readonly Face[]): string {
  const css = faces
    .map(
      (f) =>
        `@font-face{font-family:'${family}';src:url('${absolute(f.url)}') format('woff2');font-weight:${f.weight};font-display:block}`,
    )
    .join('\n');
  return URL.createObjectURL(new Blob([css], { type: 'text/css' }));
}

/** Bundled faces other examples may register under their own family names. */
export const FACES = {
  sans: STAND_INS['Alibaba PuHuiTi'] as Face[],
  serif: STAND_INS['Source Han Serif'] as Face[],
  brush: STAND_INS['LXGW WenKai'] as Face[],
  hand: STAND_INS['851tegakizatsu'] as Face[],
};

/** Swaps the CDN fonts for the stand-ins once per page and waits until they can measure text. */
export const installLocalFonts = once(async () => {
  // Same family name, no URLs: getFontURLs() finds nothing, so no <link> is added.
  for (const family of LOCAL_FONTS) registerFont({ fontFamily: family, name: family, baseUrl: '', fontWeight: {} });
  // Text is measured once, at render: a font still loading would be measured as the fallback.
  await loadFaces(STAND_INS);
});
