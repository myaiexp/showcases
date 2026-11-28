// PolygonGraphics: a hierarchy with two holes, extrudedHeight and an outline
import { Cartesian3, CesiumWidget, Color, ConstantProperty, HeadingPitchRange, PolygonHierarchy } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const ring = (cx: number, cy: number, r: number, n = 7): number[] =>
    Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * 0.8 * Math.sin((i / n) * 2 * Math.PI)]).flat();
  // The outer ring is `positions`; each hole is its own PolygonHierarchy in `holes`.
  const hierarchy = new PolygonHierarchy(Cartesian3.fromDegreesArray(ring(10, 47, 6, 9)), [
    new PolygonHierarchy(Cartesian3.fromDegreesArray(ring(7.5, 47, 1.6, 5))),
    new PolygonHierarchy(Cartesian3.fromDegreesArray(ring(12.5, 47.5, 2, 6))),
  ]);
  const poly = widget.entities.add({
    polygon: {
      hierarchy,
      height: 0,
      extrudedHeight: 200000,
      material: Color.fromCssColorString('#2a9d8f').withAlpha(0.85),
      outline: true,
      outlineColor: Color.WHITE,
      closeTop: true,
    },
  });
  // lookAt aims the camera at the subject, so rotateRight below circles it (from a plain setView it
  // would circle the Earth's centre and carry the subject out of view).
  widget.camera.lookAt(Cartesian3.fromDegrees(10, 47), new HeadingPitchRange(0, -0.7, stage.preview ? 2.6e6 : 2.1e6));
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.15));
  // A new extrudedHeight rebuilds the geometry in a worker, so a card changes it every few seconds,
  // not every frame (per-frame changes never finish building and nothing is drawn).
  if (stage.preview) stage.every(3000, (i) => (poly.polygon!.extrudedHeight = new ConstantProperty(i % 2 ? 320000 : 120000)));
  if (stage.bar) slider(stage.bar, 'extrudedHeight (km)', [0, 500, 10], 200, (v) => (poly.polygon!.extrudedHeight = new ConstantProperty(v * 1000)));
  return () => stage.dispose();
};

export default mount;
