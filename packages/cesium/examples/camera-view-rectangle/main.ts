// Camera.computeViewRectangle: an entity outlines the area a tilting camera
import { Cartesian3, CesiumWidget, Color, ConstantProperty, Math as CesiumMath, Rectangle } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { readout } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const camera = widget.camera;
  camera.setView({ destination: Cartesian3.fromDegrees(0, 0, 3e7) });

  // The outline is the visible rectangle shrunk to a quarter around its centre, so it stays inside the view.
  let rect: Rectangle | undefined;
  const box = widget.entities.add({
    rectangle: {
      coordinates: Rectangle.fromDegrees(-1, -1, 1, 1),
      material: Color.CYAN.withAlpha(0.35),
      outline: true,
      outlineColor: Color.CYAN,
    },
  });
  const out = stage.bar ? readout(stage.box) : null;
  stage.loop((_dt, t) => {
    const height = 6e6 + 4e6 * Math.sin(t * 0.4);
    camera.setView({
      destination: Cartesian3.fromDegrees(40 * Math.sin(t * 0.3), 20, height),
      orientation: { heading: 0, pitch: CesiumMath.toRadians(-90), roll: 0 },
    });
    // undefined when the globe fills the view (no rectangle can describe it).
    rect = camera.computeViewRectangle();
    if (!rect) return;
    const cx = (rect.west + rect.east) / 2;
    const cy = (rect.south + rect.north) / 2;
    const hw = (rect.east - rect.west) / 8;
    const hh = (rect.north - rect.south) / 8;
    box.rectangle!.coordinates = new ConstantProperty(new Rectangle(cx - hw, cy - hh, cx + hw, cy + hh));
    if (out) {
      out.textContent = `west ${CesiumMath.toDegrees(rect.west).toFixed(1)}  south ${CesiumMath.toDegrees(rect.south).toFixed(1)}  east ${CesiumMath.toDegrees(rect.east).toFixed(1)}  north ${CesiumMath.toDegrees(rect.north).toFixed(1)}`;
    }
  });
  return () => stage.dispose();
};

export default mount;
