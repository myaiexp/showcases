// CumulusCloud color and brightness: a sunset of tinted, pulsing clouds
import { Cartesian2, Cartesian3, CesiumWidget, Color, CloudCollection, CloudType } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget, '#2a3340');
  lookAt(widget, { lon: 0, lat: 0, height: 1200, range: 2400, pitch: 6 });

  const clouds = widget.scene.primitives.add(new CloudCollection());
  const tints = ['#ffffff', '#ffd9a8', '#ff9d7a', '#c6a4ff', '#8fc8ff'];
  const field = tints.map((css, i) =>
    clouds.add({
      position: Cartesian3.fromDegrees((i - 2) * 0.012, ((i * 3) % 2) * 0.004 - 0.002, 1200 + (i % 2) * 150),
      scale: new Cartesian2(1000, 380),
      maximumSize: new Cartesian3(50, 16, 14),
      slice: 0.3,
      cloudType: CloudType.CUMULUS,
      color: Color.fromCssColorString(css),
      brightness: 1,
    }),
  );

  // Brightness scales the cloud's own shading (0 is dark); colour tints the whole cloud.
  let brightness = 1;
  stage.loop((_dt, t) => {
    field.forEach((c, i) => (c.brightness = brightness * (0.65 + 0.35 * Math.sin(t * 1.2 + i))));
  });

  if (stage.bar) slider(stage.bar, 'brightness', [0, 2, 0.1], brightness, (v) => (brightness = v));
  return () => stage.dispose();
};

export default mount;
