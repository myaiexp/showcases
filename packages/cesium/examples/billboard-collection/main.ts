// Pins and spinning arrows in a BillboardCollection from canvas sprites
import { Cartesian3, CesiumWidget, HeightReference, NearFarScalar, VerticalOrigin, BillboardCollection, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { drift, hue, lookAt, slateGlobe } from '../../shared/b-view.ts';
import { arrow, pin } from '../../shared/b-sprites.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, range: 5200, pitch: -48 });

  const billboards = widget.scene.primitives.add(new BillboardCollection({ scene: widget.scene }));

  // Each kind of pin paints its canvas once; later billboards reuse the first one's `image` (one texture).
  const rings = 3;
  const pinImages = Array.from({ length: rings }, (_, k) => pin(`hsl(${k * 120} 75% 55%)`));
  const used: (string | undefined)[] = [];
  const pins = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const b = billboards.add({
      position: Cartesian3.fromDegrees(0.02 * Math.cos(a), 0.02 * Math.sin(a)),
      image: used[i % rings] ?? pinImages[i % rings],
      verticalOrigin: VerticalOrigin.BOTTOM,
      heightReference: HeightReference.CLAMP_TO_GROUND,
      // Shrink with distance: full size within 3 km, 60% at 9 km.
      scaleByDistance: new NearFarScalar(3000, 1.2, 9000, 0.6),
    });
    used[i % rings] ??= b.image;
    return b;
  });
  // A ring of arrows lying flat on the map (`alignedAxis`), 300 m wide in world metres.
  const arrowImage = arrow('#ffd166');
  const arrows = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return billboards.add({
      position: Cartesian3.fromDegrees(0.007 * Math.cos(a), 0.007 * Math.sin(a), 20),
      image: arrowImage,
      alignedAxis: Cartesian3.UNIT_Z,
      sizeInMeters: true,
      width: 260,
      height: 260,
      color: hue(i, 12, 0.9, 0.65),
    });
  });

  let speed = 1;
  let bounce = true;
  stage.loop((_dt, t) => {
    arrows.forEach((b, i) => (b.rotation = CesiumMath.toRadians(t * 40 * speed + i * 30)));
    pins.forEach((b, i) => (b.scale = bounce ? 1 + 0.25 * Math.sin(t * 3 + i * 0.5) : 1));
  });
  drift(stage, widget, 0.12);

  if (stage.bar) {
    slider(stage.bar, 'Spin speed', [0, 4, 0.1], speed, (v) => (speed = v));
    toggle(stage.bar, 'Pulse pins', true, (v) => (bounce = v));
  }
  return () => stage.dispose();
};

export default mount;
