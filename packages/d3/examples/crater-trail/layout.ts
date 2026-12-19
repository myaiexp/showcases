// Layout: where the map, stats, profile and panel go for a given size
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Arrangement {
  mode: 'card' | 'wide' | 'narrow';
  map: Rect;
  stats: Rect;
  /** The profile chart plus, below it, the brush strip. */
  profile: Rect;
  /** Height of the brush strip at the bottom of `profile`: 0 in a card. */
  strip: number;
  /** Wide: the column on the right. Narrow: the controls under the profile. Null in a card. */
  panel: Rect | null;
}

export const WIDE = 720;
const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

export function arrange(width: number, height: number, preview: boolean): Arrangement {
  if (preview) {
    const stats = 26;
    const profile = clamp(Math.round(height * 0.27), 64, 96);
    const map = Math.max(80, height - stats - profile);
    return {
      mode: 'card',
      map: { x: 0, y: 0, w: width, h: map },
      stats: { x: 0, y: map, w: width, h: stats },
      profile: { x: 0, y: map + stats, w: width, h: height - map - stats },
      strip: 0,
      panel: null,
    };
  }
  const strip = 30;
  if (width >= WIDE) {
    const pw = clamp(Math.round(width * 0.28), 280, 340);
    const left = width - pw;
    const stats = 50;
    const chart = clamp(Math.round(height * 0.26), 120, 190);
    const map = Math.max(120, height - stats - chart - strip);
    return {
      mode: 'wide',
      map: { x: 0, y: 0, w: left, h: map },
      stats: { x: 0, y: map, w: left, h: stats },
      profile: { x: 0, y: map + stats, w: left, h: height - map - stats },
      strip,
      panel: { x: left, y: 0, w: pw, h: height },
    };
  }
  const controls = 96;
  const stats = 52;
  const chart = clamp(Math.round(height * 0.19), 84, 130);
  const map = Math.max(120, height - controls - stats - chart - strip);
  return {
    mode: 'narrow',
    map: { x: 0, y: 0, w: width, h: map },
    stats: { x: 0, y: map, w: width, h: stats },
    profile: { x: 0, y: map + stats, w: width, h: chart + strip },
    strip,
    panel: { x: 0, y: map + stats + chart + strip, w: width, h: controls },
  };
}
