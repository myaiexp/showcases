// Canvas helpers: paint an image in code and hand it to Cesium as a data: URL or canvas
/** A canvas of the given size, drawn by `draw`. */
export function paint(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  if (g) draw(g, w, h);
  return canvas;
}

/** The same drawing as a data: URL, for providers and materials that take a url. */
export function paintUrl(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): string {
  return paint(w, h, draw).toDataURL('image/png');
}
