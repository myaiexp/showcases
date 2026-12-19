// Screen size, camera fitting and HUD cameras for the showcase games, in CSS pixels
import * as Phaser from 'phaser';

/** The scene box in CSS pixels, and the canvas pixels per CSS pixel. */
export interface Screen {
  width: number;
  height: number;
  res: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The stage shows the game at zoom 1/res, so the game size over res is the box's CSS size. */
export function screenOf(scene: Phaser.Scene): Screen {
  const scale = scene.scale;
  const res = 1 / (scale.zoom || 1);
  return { width: scale.width / res, height: scale.height / res, res };
}

/**
 * Zooms and centres `cam` so the world rectangle `rect` (plus `pad` world units each side) fits
 * its viewport; the longer axis shows more world. Returns the zoom.
 */
export function fitCamera(cam: Phaser.Cameras.Scene2D.Camera, rect: Rect, pad = 0): number {
  const zoom = Math.min(cam.width / (rect.width + pad * 2), cam.height / (rect.height + pad * 2));
  cam.setZoom(zoom);
  cam.centerOn(rect.x + rect.width / 2, rect.y + rect.height / 2);
  return zoom;
}

/**
 * Makes the scene's main camera count in CSS pixels from the top left: zoom res, origin 0, no
 * scroll. A HUD scene calls it once in create(); Text made with label() stays sharp under it.
 */
export function hudCamera(scene: Phaser.Scene): Phaser.Cameras.Scene2D.Camera {
  const { res } = screenOf(scene);
  return scene.cameras.main.setOrigin(0, 0).setZoom(res).setScroll(0, 0);
}

/**
 * Calls `fn` now and after every resize of the game (the stage resizes it with the box). The
 * listener goes when the scene shuts down, so a scene.restart does not stack them. Cameras the
 * size of the game have already been resized when `fn` runs.
 */
export function onResize(scene: Phaser.Scene, fn: (screen: Screen) => void): void {
  const handler = (): void => fn(screenOf(scene));
  scene.scale.on(Phaser.Scale.Events.RESIZE, handler);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, handler));
  handler();
}

/** The pointer's position in CSS pixels on the screen (for HUD hit tests). */
export function pointerCss(scene: Phaser.Scene, pointer: Phaser.Input.Pointer): { x: number; y: number } {
  const { res } = screenOf(scene);
  return { x: pointer.x / res, y: pointer.y / res };
}
