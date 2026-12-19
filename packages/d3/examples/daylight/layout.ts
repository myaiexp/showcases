// Where the globe, the panel and the card's strip go for a given size: pure geometry
const WIDE = 720;
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Arrangement {
  globe: Rect;
  /** Full view: the panel with readouts, plots and controls. */
  panel: Rect | null;
  /** Card: the title strip, and the plots column when the card is wide enough. */
  strip: Rect | null;
  plots: Rect | null;
  wide: boolean;
  /** Full view: room for the headline's standfirst, and for the explaining sentence when stacked. */
  deck: boolean;
  say: boolean;
}

const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

export function arrange(width: number, height: number, preview: boolean): Arrangement {
  const none = { panel: null, strip: null, plots: null, deck: false, say: false };
  if (preview) {
    if (width >= 480) {
      const gw = Math.round(Math.min(height, width * 0.55));
      const stripH = 58;
      return {
        ...none,
        globe: { x: 0, y: 0, w: gw, h: height },
        strip: { x: gw, y: 10, w: width - gw - 12, h: stripH },
        plots: { x: gw, y: 10 + stripH, w: width - gw, h: height - stripH - 10 },
        wide: true,
      };
    }
    return { ...none, globe: { x: 0, y: 30, w: width, h: height - 30 }, strip: { x: 0, y: 0, w: width, h: 30 }, wide: false };
  }
  if (width >= WIDE) {
    const pw = Math.round(clamp(width * 0.42, 340, 470));
    return { ...none, globe: { x: 0, y: 0, w: width - pw, h: height }, panel: { x: width - pw, y: 0, w: pw, h: height }, wide: true, deck: height >= 660, say: true };
  }
  const gh = Math.round(clamp(height * 0.42, 190, width * 0.9));
  return {
    ...none,
    globe: { x: 0, y: 0, w: width, h: gh },
    panel: { x: 0, y: gh, w: width, h: height - gh },
    wide: false,
    say: height >= 640,
  };
}
