// CloudCollection.noiseOffset gives the same clouds new shapes
import { Cartesian2, Cartesian3, CesiumWidget, CloudCollection, CloudType } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget, '#365c3a');
  lookAt(widget, { lon: 0, lat: 0, height: 1100, range: 1800, pitch: 6 });

  // noiseDetail is chosen once (a power of two, 8 to 32): changing it rebuilds the noise texture.
  const clouds = widget.scene.primitives.add(new CloudCollection({ noiseDetail: 16 }));
  for (let i = 0; i < 3; i++) {
    clouds.add({
      position: Cartesian3.fromDegrees((i - 1) * 0.011, 0, 1100),
      scale: new Cartesian2(950, 400),
      maximumSize: new Cartesian3(50, 16, 14),
      slice: 0.4,
      cloudType: CloudType.CUMULUS,
    });
  }

  // noiseOffset translates the noise texture's coordinates: every cloud takes new shapes from it.
  let auto = true;
  let offset = 0;
  stage.loop((_dt, t) => {
    if (auto) clouds.noiseOffset = new Cartesian3(t * 0.8, t * 0.3, 0);
    else clouds.noiseOffset = new Cartesian3(offset, 0, 0);
  });

  if (stage.bar) {
    toggle(stage.bar, 'Animate', true, (v) => (auto = v));
    slider(stage.bar, 'noiseOffset.x', [0, 40, 0.5], offset, (v) => {
      auto = false;
      offset = v;
    });
  }
  return () => stage.dispose();
};

export default mount;
