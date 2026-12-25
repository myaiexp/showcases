// Sizes a canvas to w x h CSS pixels at the screen's pixel ratio (at most 2) and returns its 2D context

/**
 * The backing store follows the pixel ratio and the context is scaled to match, so drawing code
 * works in CSS pixels. Setting the size clears the canvas and resets its context's state: call
 * it on a resize, then redraw. `stage.canvas()` does this for a canvas that fills the stage;
 * call it yourself for one that covers part of it.
 */
export function fitCanvas(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('no 2d canvas context');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  return context;
}
