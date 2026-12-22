// Fog over rolling terrain from low down
import { CesiumWidget, Color } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { lookAt } from '../../shared/b-view.ts';
import { colourByHeight, hillTerrain } from '../../shared/b-terrain.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: false, terrainProvider: hillTerrain(), creditContainer: stage.credits }),
  );
  const { scene } = widget;
  colourByHeight(scene);
  scene.globe.baseColor = Color.DARKSLATEGRAY;
  // A low camera looking at the horizon, 1.2 km above the hills.
  lookAt(widget, { lon: 0, lat: 0, height: 700, range: 5200, pitch: -9, heading: 0 });

  const fog = scene.fog;
  fog.enabled = true;
  let density = 2e-4;
  let auto = true;
  stage.loop((_dt, t) => {
    widget.camera.rotateRight(_dt * 0.05);
    if (auto) fog.density = 4e-5 + 6e-4 * (0.5 + 0.5 * Math.sin(t * 0.8));
  });

  if (stage.bar) {
    toggle(stage.bar, 'Fog', true, (v) => (fog.enabled = v));
    toggle(stage.bar, 'Animate density', true, (v) => (auto = v));
    slider(stage.bar, 'density (x1e-5)', [0, 100, 2], density * 1e5, (v) => {
      auto = false;
      fog.density = v * 1e-5;
    });
    slider(stage.bar, 'minimumBrightness', [0, 0.5, 0.02], fog.minimumBrightness, (v) => (fog.minimumBrightness = v));
  }
  return () => stage.dispose();
};

export default mount;
