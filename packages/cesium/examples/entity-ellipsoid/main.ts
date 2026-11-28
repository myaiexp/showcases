// EllipsoidGraphics: radii, a hollow innerRadii shell
import { Cartesian3, CesiumWidget, Color, ConstantProperty, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const at = (lon: number): Cartesian3 => Cartesian3.fromDegrees(lon, 20, 400000);
  widget.entities.add({
    position: at(-20),
    ellipsoid: { radii: new Cartesian3(500000, 500000, 250000), material: Color.fromCssColorString('#4361ee').withAlpha(0.7), slicePartitions: 24, stackPartitions: 24 },
  });
  // innerRadii hollows the shape; fill off and outline on shows its grid.
  widget.entities.add({
    position: at(0),
    ellipsoid: {
      radii: new Cartesian3(500000, 500000, 500000),
      innerRadii: new Cartesian3(250000, 250000, 250000),
      material: Color.TOMATO.withAlpha(0.35),
      outline: true,
      outlineColor: Color.WHITE,
      slicePartitions: 16,
      stackPartitions: 16,
    },
  });
  // minimumClock / maximumClock cut a wedge around the vertical axis, like a slice of fruit.
  const slice = widget.entities.add({
    position: at(20),
    ellipsoid: {
      radii: new Cartesian3(500000, 500000, 500000),
      minimumClock: 0,
      maximumClock: CesiumMath.toRadians(250),
      material: Color.fromCssColorString('#2a9d8f'),
      outline: true,
      outlineColor: Color.BLACK,
    },
  });
  widget.camera.setView({ destination: Cartesian3.fromDegrees(0, -5, stage.preview ? 4.2e6 : 3.4e6), orientation: { heading: 0, pitch: CesiumMath.toRadians(-55), roll: 0 } });
  // Each new maximumClock rebuilds the geometry in a worker: step it every few seconds, not every frame.
  if (stage.preview) {
    stage.every(2500, (i) => (slice.ellipsoid!.maximumClock = new ConstantProperty(CesiumMath.toRadians([120, 220, 320][i % 3]!))));
  }
  if (stage.bar) slider(stage.bar, 'maximumClock (°)', [10, 360, 5], 250, (v) => (slice.ellipsoid!.maximumClock = new ConstantProperty(CesiumMath.toRadians(v))));
  return () => stage.dispose();
};

export default mount;
