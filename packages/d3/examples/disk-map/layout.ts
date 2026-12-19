// Disk Map: where the map and the side panel go for a given size, wide, stacked or (in a small card) a strip
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Arrangement {
  mode: 'wide' | 'stacked' | 'strip';
  map: Rect;
  panel: Rect;
  /** How many of the largest items the list shows. */
  rows: number;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

export function arrange(width: number, height: number, preview: boolean): Arrangement {
  const wide = preview ? width >= 480 : width >= 720;
  if (wide) {
    const pw = preview ? clamp(Math.round(width * 0.42), 190, 270) : clamp(Math.round(width * 0.34), 300, 380);
    return {
      mode: 'wide',
      map: { x: 0, y: 0, w: width - pw, h: height },
      panel: { x: width - pw, y: 0, w: pw, h: height },
      rows: preview ? 6 : height < 520 ? 6 : 8,
    };
  }
  if (preview) {
    const strip = 30;
    return { mode: 'strip', map: { x: 0, y: strip, w: width, h: height - strip }, panel: { x: 0, y: 0, w: width, h: strip }, rows: 0 };
  }
  const mapH = Math.round(clamp(height * 0.5, 200, Math.max(200, height - 210)));
  return {
    mode: 'stacked',
    map: { x: 0, y: 0, w: width, h: mapH },
    panel: { x: 0, y: mapH, w: width, h: height - mapH },
    rows: 5,
  };
}
