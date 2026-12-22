// CumulusCloud.slice: from the whole volume to one cross-section
import { Cartesian2, Cartesian3, CesiumWidget, CloudCollection, CloudType } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget, '#365c3a');
  lookAt(widget, { lon: 0, lat: 0, height: 1000, range: 1600, pitch: 6 });

  const clouds = widget.scene.primitives.add(new CloudCollection());
  const cloud = clouds.add({
    position: Cartesian3.fromDegrees(0, 0, 1000),
    scale: new Cartesian2(1500, 500),
    maximumSize: new Cartesian3(50, 15, 13),
    cloudType: CloudType.CUMULUS,
    // -1 draws the whole volume; 0 to 1 draws one cross-section of it, front to back.
    slice: -1,
  });

  let auto = true;
  stage.loop((_dt, t) => {
    if (auto) cloud.slice = -1 + 2 * (0.5 + 0.5 * Math.sin(t * 0.6));
  });

  if (stage.bar) {
    toggle(stage.bar, 'Sweep slice', true, (v) => (auto = v));
    slider(stage.bar, 'slice', [-1, 1, 0.05], -1, (v) => {
      auto = false;
      cloud.slice = v;
    });
  }
  return () => stage.dispose();
};

export default mount;
