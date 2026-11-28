// CustomHeightmapTerrainProvider: a volcano with a crater lake
import {
  Cartesian3,
  Math as CesiumMath,
  CesiumWidget,
  CustomHeightmapTerrainProvider,
  HeadingPitchRange,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { reliefMaterial } from '../../shared/a-terrain.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const crater = 600;
  const size = 32;
  // The callback is asked for tile (x, y, level) and returns size × size heights, north row first.
  const provider: CustomHeightmapTerrainProvider = new CustomHeightmapTerrainProvider({
    width: size,
    height: size,
    callback(x, y, level) {
      const r = provider.tilingScheme.tileXYToRectangle(x, y, level);
      const out = new Float32Array(size * size);
      for (let row = 0; row < size; row++) {
        const lat = CesiumMath.toDegrees(r.north - ((r.north - r.south) * row) / (size - 1));
        for (let col = 0; col < size; col++) {
          const lon = CesiumMath.toDegrees(r.west + ((r.east - r.west) * col) / (size - 1));
          const d = Math.hypot(lon - 15, (lat - 38) * 1.2);
          const cone = 3300 * Math.exp(-d * d * 5);
          const pit = crater * Math.exp(-d * d * 120);
          out[row * size + col] = Math.max(0, cone - pit - 40);
        }
      }
      return out;
    },
  });
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: false, terrainProvider: provider, creditContainer: stage.credits }),
  );
  // Computed terrain has no normals, so lighting cannot show relief: tint the globe by height instead.
  widget.scene.globe.material = reliefMaterial(widget.scene, 2000);
  widget.scene.globe.enableLighting = true;
  // lookAt aims the camera at the subject, so rotateRight below circles it (from a plain setView it
  // would circle the Earth's centre and carry the subject out of view).
  widget.camera.lookAt(Cartesian3.fromDegrees(15, 38), new HeadingPitchRange(0, CesiumMath.toRadians(-14), 60000));
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.15));
  return () => stage.dispose();
};

export default mount;
