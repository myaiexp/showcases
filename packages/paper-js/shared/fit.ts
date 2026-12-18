// Contain fit of a scene rectangle into a view: the zoom and centre that show all of it

export interface Fit {
  zoom: number;
  center: readonly [number, number];
}

/**
 * The zoom that fits the whole `scene` inside `view` (both [width, height]) and the scene's
 * centre to put at the view's centre. Null when either has a zero or non-finite side, which
 * happens while a card is hidden or not laid out yet: callers keep their previous fit.
 */
export function fitScene(view: readonly [number, number], scene: readonly [number, number]): Fit | null {
  const sides = [...view, ...scene];
  if (sides.some((s) => !Number.isFinite(s) || s <= 0)) return null;
  const [vw, vh] = view;
  const [sw, sh] = scene;
  return { zoom: Math.min(vw / sw, vh / sh), center: [sw / 2, sh / 2] };
}
