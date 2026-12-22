// HDR with a tonemapper and exposure on a sunlit airliner
import { Cartesian3, CesiumWidget, JulianDate, Matrix4, Tonemapper, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { select, slider, toggle } from '../../shared/controls.ts';
import { airplane } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const names = ['ACES', 'FILMIC', 'PBR_NEUTRAL', 'REINHARD', 'MODIFIED_REINHARD'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  const { scene } = widget;
  slateGlobe(widget, '#3a4a5a');
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T13:00:00Z');
  lookAt(widget, { lon: 0, lat: 0, height: 60, range: 110, pitch: -20, heading: 30 });

  const model = await addModel(stage, scene, {
    url: airplane(),
    modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 60), undefined, new Matrix4()),
  });
  if (!model) return () => stage.dispose();

  // HDR renders in floating-point and needs a tonemapper to fit the screen; not every GPU supports it.
  scene.highDynamicRange = scene.highDynamicRangeSupported;
  scene.postProcessStages.tonemapper = Tonemapper.ACES;
  scene.postProcessStages.exposure = 1;
  scene.light.intensity = 3;

  if (stage.preview) stage.every(2200, (i) => {
    scene.postProcessStages.tonemapper = Tonemapper[names[i % names.length]!];
    scene.postProcessStages.exposure = 0.6 + (i % 3) * 0.6;
  });
  drift(stage, widget, 0.25);

  if (stage.bar) {
    toggle(stage.bar, 'highDynamicRange', scene.highDynamicRange, (v) => (scene.highDynamicRange = v && scene.highDynamicRangeSupported));
    select(stage.bar, 'tonemapper', names, 'ACES', (v) => (scene.postProcessStages.tonemapper = Tonemapper[v]));
    slider(stage.bar, 'exposure', [0.2, 4, 0.1], 1, (v) => (scene.postProcessStages.exposure = v));
    slider(stage.bar, 'light intensity', [0.5, 10, 0.5], 3, (v) => (scene.light.intensity = v));
  }
  return () => stage.dispose();
};

export default mount;
