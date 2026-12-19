// Where the map and the panel go in the stage: side by side when wide (the card too, when it has room), stacked when narrow
const WIDE = 720;
const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function arrange(width: number, height: number, preview: boolean): { map: Box; panel: Box | null; wide: boolean } {
  if (preview) {
    if (width < 480) return { map: { x: 0, y: 0, w: width, h: height }, panel: null, wide: false };
    const mw = Math.min(height + 30, width - 220);
    return { map: { x: 0, y: 0, w: mw, h: height }, panel: { x: mw, y: 0, w: width - mw, h: height }, wide: true };
  }
  if (width >= WIDE) {
    const pw = Math.round(clamp(width * 0.32, 290, 370));
    return { map: { x: 0, y: 0, w: width - pw, h: height }, panel: { x: width - pw, y: 0, w: pw, h: height }, wide: true };
  }
  const ph = Math.round(clamp(height * 0.42, 215, 290));
  return { map: { x: 0, y: 0, w: width, h: height - ph }, panel: { x: 0, y: height - ph, w: width, h: ph }, wide: false };
}

export const place = (node: Element, b: Box): void => {
  const style = (node as HTMLElement | SVGElement).style;
  style.left = `${b.x}px`;
  style.top = `${b.y}px`;
  style.width = `${b.w}px`;
  style.height = `${b.h}px`;
};
