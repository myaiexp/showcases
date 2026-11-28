// sampleTerrain reads heights along a line: a polyline and a profile follow
import {
  Cartesian2,
  Cartesian3,
  Cartographic,
  Math as CesiumMath,
  CesiumWidget,
  Color,
  HeadingPitchRange,
  sampleTerrain,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { heightmapTerrain, mountains, RANGE, reliefMaterial } from '../../shared/a-terrain.ts';
import { readout } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const terrainProvider = heightmapTerrain(mountains);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, terrainProvider, creditContainer: stage.credits }));
  // Computed terrain has no normals, so lighting cannot show relief: tint the globe by height instead.
  widget.scene.globe.material = reliefMaterial(widget.scene);
  widget.scene.globe.enableLighting = true;
  widget.scene.globe.depthTestAgainstTerrain = true;
  // lookAt aims the camera at the subject, so rotateRight below circles it (from a plain setView it
  // would circle the Earth's centre and carry the subject out of view).
  widget.camera.lookAt(Cartesian3.fromDegrees(RANGE.lon, RANGE.lat), new HeadingPitchRange(0, CesiumMath.toRadians(-30), 120000));

  // 40 points along a west-to-east line through the range; sampleTerrain fills in each height.
  const samples = Array.from({ length: 40 }, (_, i) => Cartographic.fromDegrees(RANGE.lon - 0.7 + (1.4 * i) / 39, RANGE.lat + 0.04));
  const out = stage.bar ? readout(stage.box) : null;
  void sampleTerrain(terrainProvider, 9, samples).then((updated) => {
    if (stage.disposed) return;
    const top = updated.reduce((a, b) => (b.height > a.height ? b : a));
    // Lift the polyline 150 m above the sampled ground and drop a stake at the highest point.
    widget.entities.add({
      polyline: {
        positions: updated.map((c) => Cartesian3.fromRadians(c.longitude, c.latitude, c.height + 150)),
        width: 4,
        material: Color.ORANGE,
      },
    });
    widget.entities.add({
      position: Cartesian3.fromRadians(top.longitude, top.latitude, top.height),
      point: { pixelSize: 12, color: Color.RED },
      label: { text: `${Math.round(top.height)} m`, showBackground: true, pixelOffset: new Cartesian2(0, -22) },
    });
    if (out) out.textContent = `highest sample: ${top.height.toFixed(0)} m at ${CesiumMath.toDegrees(top.longitude).toFixed(2)}°E (level 9, 40 samples)`;
  });
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.08));
  return () => stage.dispose();
};

export default mount;
