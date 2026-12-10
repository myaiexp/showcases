// Globe sample data: an earth base layer and camera placement in ECEF
//
// The globe examples start from the same painted earth as the Showcase; the entities and options
// they are about (Glow, Atmosphere, graticule, controls...) are written in each example.
import type { Camera } from 'three';
import Coordinates from '@giro3d/giro3d/core/geographic/Coordinates.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { WorldStyle } from './world.ts';
import { paintWorld } from './world.ts';

/** A colour layer covering the whole earth, painted from Natural Earth land. */
export function earthLayer(preview: boolean, style: WorldStyle = {}): ColorLayer {
  return new ColorLayer({
    name: 'earth',
    source: new StaticImageSource({
      source: paintWorld(preview ? 1024 : 4096, { ocean: '#174f86', land: '#7fa552', borders: '#e8e4c0', ...style }),
      extent: Extent.WGS84,
    }),
  });
}

/** Puts `camera` above (lon, lat) at `altitude` metres, looking at the centre of the earth. */
export function placeCamera(camera: Camera, lon: number, lat: number, altitude: number): void {
  new Coordinates(CoordinateSystem.epsg4326, lon, lat, altitude).as(CoordinateSystem.epsg4978).toVector3(camera.position);
  camera.lookAt(0, 0, 0);
}
