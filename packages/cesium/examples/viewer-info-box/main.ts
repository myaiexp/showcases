// The info box shows an entity's description as HTML when it is selected
import { Cartesian3, Color, Viewer } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';

const cities = [
  { name: 'Helsinki', lon: 24.94, lat: 60.17, pop: '0.66 M', blurb: 'Capital of Finland, on the Gulf of Finland.' },
  { name: 'Lagos', lon: 3.39, lat: 6.52, pop: '15 M', blurb: 'Largest city in Nigeria, on the Atlantic coast.' },
  { name: 'Lima', lon: -77.04, lat: -12.05, pop: '10 M', blurb: 'Capital of Peru, on the Pacific.' },
  { name: 'Osaka', lon: 135.5, lat: 34.69, pop: '2.7 M', blurb: 'A port city on Osaka Bay.' },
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
      creditContainer: stage.credits,
    }),
  );
  // description is an HTML string; the info box renders it in a sandboxed iframe.
  const entities = cities.map((c) =>
    viewer.entities.add({
      name: c.name,
      position: Cartesian3.fromDegrees(c.lon, c.lat),
      point: { pixelSize: 12, color: Color.GOLD },
      description: `<p>${c.blurb}</p><table class="cesium-infoBox-defaultTable"><tbody><tr><th>Population</th><td>${c.pop}</td></tr><tr><th>Longitude</th><td>${c.lon}</td></tr></tbody></table>`,
    }),
  );
  viewer.camera.setView({ destination: Cartesian3.fromDegrees(20, 25, 22e6) });
  const show = (i: number): void => {
    viewer.selectedEntity = entities[i % entities.length];
  };
  show(0);
  stage.every(3500, show);
  if (stage.bar) {
    const sel = select(stage.bar, 'Selected', cities.map((c) => c.name), 'Helsinki', (n) => {
      viewer.selectedEntity = entities.find((e) => e.name === n);
    });
    viewer.selectedEntityChanged.addEventListener((e) => {
      if (e?.name) sel.value = e.name;
    });
  }
  return () => stage.dispose();
};

export default mount;
