// A cumulus cloud field in a CloudCollection, drifting with the wind
import { Cartesian2, Cartesian3, CesiumWidget, CloudCollection, CloudType } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';

const M = 111320; // metres per degree

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget, '#365c3a');
  lookAt(widget, { lon: 0, lat: 0, height: 1400, range: 2200, pitch: 8, heading: 0 });

  const clouds = widget.scene.primitives.add(new CloudCollection({ noiseDetail: 16 }));
  const field = Array.from({ length: 7 }, (_, i) => ({
    x: -3000 + i * 1000,
    north: ((i * 5) % 4) * 600 - 800,
    up: 1400 + (i % 3) * 120,
    cloud: clouds.add({
      position: Cartesian3.ZERO,
      // `scale` is the size of the cloud's billboard; `maximumSize` the extent of the noise ellipsoid inside it.
      scale: new Cartesian2(1100 + (i % 3) * 300, 380 + (i % 2) * 120),
      maximumSize: new Cartesian3(50, 16, 14),
      slice: 0.36,
      cloudType: CloudType.CUMULUS,
    }),
  }));

  // Wind: slide the clouds east, wrapping at the edge of the field.
  let wind = 40;
  stage.loop((dt) => {
    for (const c of field) {
      c.x = c.x > 4000 ? -4000 : c.x + wind * dt;
      c.cloud.position = Cartesian3.fromDegrees(c.x / M, c.north / M, c.up);
    }
  });

  if (stage.bar) slider(stage.bar, 'Wind (m/s)', [0, 200, 10], wind, (v) => (wind = v));
  return () => stage.dispose();
};

export default mount;
