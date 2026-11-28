// BillboardGraphics: a canvas-painted pin with scale, tint
import { CallbackProperty, Cartesian3, CesiumWidget, Color, HorizontalOrigin, VerticalOrigin } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { paint } from '../../shared/a-paint.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  // The image is a canvas: a white arrow-shaped pin, tinted per billboard through `color`.
  const pin = paint(64, 64, (g) => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(32, 60);
    g.lineTo(8, 24);
    g.arc(32, 24, 24, Math.PI, 0);
    g.closePath();
    g.fill();
    g.fillStyle = '#0006';
    g.beginPath();
    g.arc(32, 24, 8, 0, Math.PI * 2);
    g.fill();
  });
  let scale = 1;
  let angle = 0;
  const cities = [[2.35, 48.85], [13.4, 52.5], [-3.7, 40.4], [12.5, 41.9], [24.9, 60.2], [18, 59.3]] as const;
  cities.forEach(([lon, lat], i) => {
    widget.entities.add({
      position: Cartesian3.fromDegrees(lon, lat),
      billboard: {
        image: pin,
        color: Color.fromHsl(i / 6, 0.8, 0.6),
        // bottom-centre of the pin sits on the position
        verticalOrigin: VerticalOrigin.BOTTOM,
        horizontalOrigin: HorizontalOrigin.CENTER,
        // properties can be CallbackProperty to follow state each frame
        scale: new CallbackProperty(() => scale * (i % 2 ? 1 : 0.7), false),
        rotation: new CallbackProperty(() => (i === 0 || i === 3 ? angle : 0), false),
        // with an alignedAxis the rotation is about a world axis, so the pin spins as if on the ground
        alignedAxis: i === 0 || i === 3 ? Cartesian3.UNIT_Z : undefined,
      },
    });
  });
  widget.camera.setView({ destination: Cartesian3.fromDegrees(12, 48, stage.preview ? 5.5e6 : 4.5e6) });
  stage.loop((_dt, t) => {
    angle = t * 1.2;
    if (stage.preview) scale = 1 + 0.4 * Math.sin(t * 2);
  });
  if (stage.bar) slider(stage.bar, 'scale', [0.3, 2.5, 0.1], scale, (v) => (scale = v));
  return () => stage.dispose();
};

export default mount;
