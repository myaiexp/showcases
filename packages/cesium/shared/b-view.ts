// Camera and globe helpers for the primitive, material and scene examples
import { Cartesian3, Color, HeadingPitchRange, Math as CesiumMath, type CesiumWidget } from 'cesium';
import type { Stage } from './stage.ts';

export interface Spot {
  lon: number;
  lat: number;
  /** Height of the point looked at, metres. */
  height?: number;
  /** Distance from the point, metres. */
  range: number;
  /** Compass heading and pitch of the view in degrees (pitch -90 looks straight down). */
  heading?: number;
  pitch?: number;
}

/** Points the camera at `spot`; the camera then orbits that point when dragged or rotated. */
export function lookAt(widget: CesiumWidget, spot: Spot): void {
  widget.camera.lookAt(
    Cartesian3.fromDegrees(spot.lon, spot.lat, spot.height ?? 0),
    new HeadingPitchRange(CesiumMath.toRadians(spot.heading ?? 0), CesiumMath.toRadians(spot.pitch ?? -35), spot.range),
  );
}

/** Orbits the looked-at point by `speed` radians per second (needs `lookAt` first). */
export function drift(stage: Stage, widget: CesiumWidget, speed = 0.2): void {
  stage.loop((dt) => widget.camera.rotateRight(dt * speed));
}

/** A dark, label-free globe for close-ups: no imagery, a flat slate base colour. */
export function slateGlobe(widget: CesiumWidget, css = '#1b2a38'): void {
  widget.scene.globe.baseColor = Color.fromCssColorString(css);
}

/** `i` of `n` spread round the colour wheel, as a Cesium Color. */
export function hue(i: number, n: number, s = 0.7, l = 0.55, alpha = 1): Color {
  return Color.fromHsl((i / n) % 1, s, l, alpha);
}
