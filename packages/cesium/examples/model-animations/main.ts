// Running a glTF animation with activeAnimations and a multiplier
import { Cartesian3, CesiumWidget, JulianDate, Matrix4, ModelAnimationLoop, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button, slider } from '../../shared/controls.ts';
import { windTurbine } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  lookAt(widget, { lon: 10, lat: 54, height: 60, range: 260, pitch: -10, heading: 80 });

  const model = await addModel(stage, widget.scene, {
    url: windTurbine(),
    modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(10, 54, 0), undefined, new Matrix4()),
  });
  if (!model) return () => stage.dispose();

  // The model carries one animation, `rotor-spin`. activeAnimations starts it; the multiplier scales its speed and is fixed per ModelAnimation, so a change re-adds it.
  const run = (multiplier: number): void => {
    model.activeAnimations.removeAll();
    model.activeAnimations.add({ name: 'rotor-spin', loop: ModelAnimationLoop.REPEAT, multiplier });
  };
  run(2);
  drift(stage, widget, 0.1);

  if (stage.bar) {
    slider(stage.bar, 'multiplier', [-4, 6, 0.5], 2, run);
    button(stage.bar, 'Stop all', () => model.activeAnimations.removeAll());
    button(stage.bar, 'Start every animation', () => {
      model.activeAnimations.removeAll();
      model.activeAnimations.addAll({ loop: ModelAnimationLoop.REPEAT, multiplier: 2 });
    });
  }
  return () => stage.dispose();
};

export default mount;
