// Phaser's parent-size check without its scroll bug: only a real resize emits RESIZE
import type * as Phaser from 'phaser';

/** The parts of a ScaleManager the check reads and writes. */
type Scale = Pick<
  Phaser.Scale.ScaleManager,
  'parent' | 'parentIsWindow' | 'parentSize' | 'canvas' | 'canvasBounds' | 'updateBounds' | 'getParentBounds'
>;

/**
 * Replaces `scale.getParentBounds` on this one game. Phaser's version (4.2.1) also reports a
 * change when the canvas moved, but it compares the canvas's viewport position with
 * `canvasBounds`, which `updateBounds` stores in page coordinates. On any scrolled page the two
 * differ, so the 500 ms check in `ScaleManager.step` calls `refresh()` every time and emits a
 * RESIZE with the size unchanged; every scene's resize handler then re-fits its camera (the
 * showcases' camera snapped to the middle twice a second).
 *
 * Here a size change still returns true (step then refreshes and emits RESIZE), and a moved
 * canvas re-measures `canvasBounds` in place, which is all pointer mapping needs, and returns
 * false.
 */
export function fixParentCheck(scale: Scale): void {
  // Phaser's iOS window-height branch is only for a window parent; the stage's is always a div.
  if (scale.parentIsWindow) return;
  scale.getParentBounds = function getParentBounds(): boolean {
    const parent = scale.parent as HTMLElement | null;
    if (!parent) return false;
    const rect = parent.getBoundingClientRect();
    const size = scale.parentSize;
    if (size.width !== rect.width || size.height !== rect.height) {
      size.setSize(rect.width, rect.height);
      return true;
    }
    const canvas = scale.canvas as HTMLCanvasElement | null;
    if (canvas) {
      // The same page-coordinate formula as ScaleManager.updateBounds, so equal means unmoved.
      const c = canvas.getBoundingClientRect();
      const root = document.documentElement;
      const x = c.left + (window.pageXOffset || 0) - (root.clientLeft || 0);
      const y = c.top + (window.pageYOffset || 0) - (root.clientTop || 0);
      if (x !== scale.canvasBounds.x || y !== scale.canvasBounds.y) scale.updateBounds();
    }
    return false;
  };
}
