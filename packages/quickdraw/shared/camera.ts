// Camera maths: the { x, y, z } that shows a page rectangle whole in a board
import type { Bounds, Camera, Editor } from '@quickdrawjs/core';

/**
 * The camera that fits `b` inside the board with `margin` (a fraction of the board) on every
 * side, for `editor.setCamera(...)`. The editor's screen point is (page + camera) × z, so the
 * offsets are in page units. Unlike `fitContent`, this works on an empty board.
 */
export function cameraFor(editor: Editor, b: Bounds, margin = 0.06): Camera {
  const { w, h } = editor.viewSize();
  const z = Math.min((w * (1 - margin * 2)) / b.w, (h * (1 - margin * 2)) / b.h);
  return { z, x: w / 2 / z - (b.x + b.w / 2), y: h / 2 / z - (b.y + b.h / 2) };
}
