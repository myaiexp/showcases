// A bitmap font (glyph page + BMFont text) painted in code (sample data only)
import { makeCanvas } from './art-props.ts';

export interface BitmapFontSample {
  /** The glyph page: white glyphs on transparent, so fillStyle tints work. */
  image: HTMLCanvasElement;
  /** The AngelCode BMFont text descriptor for that page. */
  fnt: string;
}

/**
 * ASCII 32..126 in a 16 x 6 grid of 16 x 28 cells, drawn in a bold monospace face.
 * White on purpose: BitmapText tints, and white is the absence of a tint.
 */
export function makeBitmapFont(): BitmapFontSample {
  const cw = 16;
  const ch = 28;
  const cols = 16;
  const [image, g] = makeCanvas(cols * cw, 6 * ch);
  g.fillStyle = '#ffffff';
  g.font = 'bold 22px monospace';
  g.textBaseline = 'top';
  g.textAlign = 'center';
  const lines = [
    'info face="sample" size=22 bold=1 italic=0 charset="" unicode=1 stretchH=100 smooth=0 aa=1 padding=0,0,0,0 spacing=0,0',
    `common lineHeight=${ch} base=22 scaleW=${image.width} scaleH=${image.height} pages=1 packed=0`,
    'page id=0 file="sample.png"',
    'chars count=95',
  ];
  for (let code = 32; code < 127; code++) {
    const i = code - 32;
    const x = (i % cols) * cw;
    const y = Math.floor(i / cols) * ch;
    g.fillText(String.fromCharCode(code), x + cw / 2, y + 2);
    lines.push(`char id=${code} x=${x} y=${y} width=${cw} height=${ch} xoffset=0 yoffset=0 xadvance=${cw} page=0 chnl=15`);
  }
  return { image, fnt: lines.join('\n') };
}
