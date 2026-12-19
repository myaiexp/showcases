// Rooftop Golf camera: fits a hole between the HUD's bands, turning a wide hole on a tall screen
import type * as Phaser from 'phaser';
import { fitCamera, type Screen } from '../../shared/game/view.ts';
import { TILE, type Layout } from './layout.ts';

const SIDE = 14;

/** Returns the zoom in CSS pixels per world unit. */
export function fitHole(cam: Phaser.Cameras.Scene2D.Camera, l: Layout, screen: Screen, preview: boolean): number {
  const { width: sw, height: sh } = screen;
  const W = l.cols * TILE;
  const H = l.rows * TILE;
  const turn = sh > sw * 1.15 && l.cols > l.rows * 1.2;
  const top = preview ? 46 : 74;
  const bottom = preview ? 8 : 56;
  // The roof slab's border sits 40 units outside the walls and must clear the HUD bands too.
  const w = (turn ? H : W) + 84;
  const h = (turn ? W : H) + 84;
  const z = Math.min((sw - SIDE * 2) / w, (sh - top - bottom) / h, 1.5);
  cam.setRotation(turn ? Math.PI / 2 : 0);
  const ext = { w: w + (SIDE * 2) / z, h: h + (top + bottom) / z };
  // The hole sits below the top band, so the view's centre is that much above the hole's centre.
  const off = (top - bottom) / 2 / z;
  const cx = W / 2 - (turn ? off : 0);
  const cy = H / 2 - (turn ? 0 : off);
  fitCamera(cam, { x: cx - ext.w / 2, y: cy - ext.h / 2, width: ext.w, height: ext.h });
  return cam.zoom / screen.res;
}

/** The camera's turn in radians (Camera has the property at run time but its typings omit it). */
export const turnOf = (cam: Phaser.Cameras.Scene2D.Camera): number => (cam as unknown as { rotation: number }).rotation;
