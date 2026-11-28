// 360 satellites as PointPrimitives with distance scaling
import {
  Cartesian3,
  CesiumWidget,
  Color,
  Math as CesiumMath,
  NearFarScalar,
  PointPrimitive,
  PointPrimitiveCollection,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { hue } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  widget.camera.setView({ destination: Cartesian3.fromDegrees(20, 25, 2.6e7) });

  const points = widget.scene.primitives.add(new PointPrimitiveCollection());
  const rings = 6;
  const perRing = 60;
  const radius = 6378137 + 2.2e6;
  const sats: { point: PointPrimitive; ring: number; slot: number }[] = [];
  for (let ring = 0; ring < rings; ring++) {
    for (let slot = 0; slot < perRing; slot++) {
      const point = points.add({
        position: Cartesian3.ZERO,
        color: hue(ring, rings, 0.9, 0.6),
        pixelSize: 7,
        outlineColor: Color.WHITE.withAlpha(0.8),
        outlineWidth: 1,
        // Points far from the camera shrink: 1x at 1.5e7 m, down to 0.4x at 4.5e7 m.
        scaleByDistance: new NearFarScalar(1.5e7, 1, 4.5e7, 0.4),
      });
      sats.push({ point, ring, slot });
    }
  }

  // Each ring is a circular orbit tilted about X by its own angle; satellites advance along it.
  let size = 7;
  let outlines = true;
  stage.loop((_dt, t) => {
    for (const { point, ring, slot } of sats) {
      const a = (slot / perRing) * Math.PI * 2 + t * 0.25 * (1 + ring * 0.1);
      const tilt = CesiumMath.toRadians(ring * 30);
      const x = Math.cos(a);
      const y = Math.sin(a) * Math.cos(tilt);
      const z = Math.sin(a) * Math.sin(tilt);
      point.position = new Cartesian3(x * radius, y * radius, z * radius);
      point.pixelSize = size + (slot % 6 === 0 ? 3 : 0);
      point.outlineWidth = outlines ? 1 : 0;
    }
    widget.camera.rotateRight(_dt * 0.08);
  });

  if (stage.bar) {
    slider(stage.bar, 'pixelSize', [2, 16, 1], size, (v) => (size = v));
    toggle(stage.bar, 'Outlines', true, (v) => (outlines = v));
  }
  return () => stage.dispose();
};

export default mount;
