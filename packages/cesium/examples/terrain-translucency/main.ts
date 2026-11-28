// Globe translucency: a see-through surface
import { Cartesian3, Math as CesiumMath, CesiumWidget, Color, HeadingPitchRange } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { heightmapTerrain, mountains, RANGE, reliefMaterial } from '../../shared/a-terrain.ts';
import { slider, toggle } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: false, terrainProvider: heightmapTerrain(mountains), creditContainer: stage.credits }),
  );
  // Computed terrain has no normals, so lighting cannot show relief: tint the globe by height instead.
  widget.scene.globe.material = reliefMaterial(widget.scene);
  const globe = widget.scene.globe;
  // Chambers buried 1.5 km below sea level, visible only when the surface is made translucent.
  for (let i = 0; i < 6; i++) {
    widget.entities.add({
      position: Cartesian3.fromDegrees(RANGE.lon - 0.3 + i * 0.12, RANGE.lat, -1500),
      box: { dimensions: new Cartesian3(5000, 5000, 3000), material: Color.fromHsl(0.05 + i * 0.1, 0.9, 0.55) },
    });
  }
  globe.depthTestAgainstTerrain = true;
  // frontFaceAlpha is the opacity of the surface seen from above.
  globe.translucency.enabled = true;
  globe.translucency.frontFaceAlpha = 0.4;
  // lookAt aims the camera at the subject, so rotateRight below circles it (from a plain setView it
  // would circle the Earth's centre and carry the subject out of view).
  widget.camera.lookAt(Cartesian3.fromDegrees(RANGE.lon, RANGE.lat), new HeadingPitchRange(0, CesiumMath.toRadians(-35), 70000));
  stage.loop((dt, t) => {
    widget.camera.rotateRight(dt * 0.1);
    if (stage.preview) globe.translucency.frontFaceAlpha = 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.9));
  });
  if (stage.bar) {
    toggle(stage.bar, 'translucency.enabled', true, (v) => (globe.translucency.enabled = v));
    slider(stage.bar, 'frontFaceAlpha', [0, 1, 0.05], 0.4, (v) => (globe.translucency.frontFaceAlpha = v));
  }
  return () => stage.dispose();
};

export default mount;
