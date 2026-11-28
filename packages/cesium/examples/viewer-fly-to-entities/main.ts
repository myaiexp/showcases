// Viewer.flyTo and zoomTo frame an entity
import { Cartesian3, Color, HeadingPitchRange, Math as CesiumMath, Viewer } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button, slider } from '../../shared/controls.ts';

const sites = [
  { name: 'Reykjavik', lon: -21.9, lat: 64.15 },
  { name: 'Nairobi', lon: 36.82, lat: -1.29 },
  { name: 'Hokkaido', lon: 142.8, lat: 43.2 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const viewer = stage.own(
    new Viewer(stage.container, {
      baseLayer: naturalEarth(),
      baseLayerPicker: false,
      geocoder: false,
      animation: false,
      timeline: false,
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      fullscreenButton: false,
      infoBox: false,
      selectionIndicator: false,
      creditContainer: stage.credits,
    }),
  );
  const entities = sites.map((s) =>
    viewer.entities.add({
      name: s.name,
      position: Cartesian3.fromDegrees(s.lon, s.lat),
      ellipse: { semiMajorAxis: 300e3, semiMinorAxis: 300e3, material: Color.TOMATO.withAlpha(0.6) },
      label: { text: s.name, showBackground: true },
    }),
  );
  viewer.camera.setView({ destination: Cartesian3.fromDegrees(20, 20, 24e6) });
  let duration = 2;
  // flyTo animates; the offset is heading, pitch and range measured from the target's centre.
  const fly = (i: number): void => {
    void viewer.flyTo(entities[i % entities.length]!, {
      duration,
      offset: new HeadingPitchRange(0, CesiumMath.toRadians(-70), 2.5e6),
    });
  };
  fly(0);
  stage.every(3500, (i) => fly(i));
  if (stage.bar) {
    sites.forEach((s, i) => button(stage.bar!, `Fly to ${s.name}`, () => fly(i)));
    button(stage.bar, 'Zoom to all', () => void viewer.zoomTo(entities));
    slider(stage.bar, 'Duration (s)', [0, 6, 0.5], duration, (v) => (duration = v));
  }
  return () => stage.dispose();
};

export default mount;
