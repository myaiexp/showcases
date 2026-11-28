// Camera.flyToBoundingSphere frames a BoundingSphere from a heading
import { BoundingSphere, Cartesian3, CesiumWidget, Color, HeadingPitchRange, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button } from '../../shared/controls.ts';

const areas = [
  { name: 'Iceland', lon: -19, lat: 64.8, radius: 250e3 },
  { name: 'Japan', lon: 138, lat: 37, radius: 800e3 },
  { name: 'Madagascar', lon: 46.7, lat: -19.4, radius: 700e3 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  widget.camera.setView({ destination: Cartesian3.fromDegrees(20, 10, 22e6) });
  const spheres = areas.map((a) => {
    const sphere = new BoundingSphere(Cartesian3.fromDegrees(a.lon, a.lat), a.radius);
    widget.entities.add({
      position: sphere.center,
      ellipse: { semiMajorAxis: a.radius, semiMinorAxis: a.radius, material: Color.ORANGE.withAlpha(0.4) },
    });
    return sphere;
  });
  const fly = (i: number): void => {
    // The offset's range of 0 lets the camera pick a distance that fits the whole sphere.
    widget.camera.flyToBoundingSphere(spheres[i % spheres.length]!, {
      duration: 2.5,
      offset: new HeadingPitchRange(CesiumMath.toRadians(i * 40), CesiumMath.toRadians(-55), 0),
    });
  };
  fly(0);
  stage.every(4000, (i) => fly(i));
  if (stage.bar) areas.forEach((a, i) => button(stage.bar!, a.name, () => fly(i)));
  return () => stage.dispose();
};

export default mount;
