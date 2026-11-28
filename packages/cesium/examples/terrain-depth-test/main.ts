// Globe.depthTestAgainstTerrain: with it off
import { Cartesian3, CesiumWidget, Color, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { heightmapTerrain, mountains, RANGE, reliefMaterial } from '../../shared/a-terrain.ts';
import { toggle } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: false, terrainProvider: heightmapTerrain(mountains), creditContainer: stage.credits }),
  );
  // Computed terrain has no normals, so lighting cannot show relief: tint the globe by height instead.
  widget.scene.globe.material = reliefMaterial(widget.scene);
  const globe = widget.scene.globe;
  globe.enableLighting = true;
  // Markers sit at ground level on the far side of the main peak, so the peak should hide them.
  for (let i = 0; i < 9; i++) {
    widget.entities.add({
      position: Cartesian3.fromDegrees(RANGE.lon - 0.25 + i * 0.06, RANGE.lat + 0.12, 600),
      point: { pixelSize: 10, color: Color.fromHsl(i / 9, 0.9, 0.6) },
    });
  }
  widget.camera.setView({
    destination: Cartesian3.fromDegrees(RANGE.lon, RANGE.lat - 0.55, 22000),
    orientation: { heading: 0, pitch: CesiumMath.toRadians(-8), roll: 0 },
  });
  globe.depthTestAgainstTerrain = false;
  if (stage.preview) stage.every(2200, (i) => (globe.depthTestAgainstTerrain = i % 2 === 1));
  if (stage.bar) toggle(stage.bar, 'depthTestAgainstTerrain', false, (v) => (globe.depthTestAgainstTerrain = v));
  return () => stage.dispose();
};

export default mount;
